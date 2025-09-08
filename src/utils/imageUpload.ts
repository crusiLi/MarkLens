// 纯前端直传 Cloudflare R2（S3 SigV4）
// 参考：https://developers.cloudflare.com/r2

import { R2_CONFIG } from '@/config/upload'

export interface UploadResult {
	success: boolean
	url?: string
	error?: string
	originalName: string
	size: number
}

interface InternalUploadConfig {
	maxSize: number
	allowedTypes: string[]
}

const LOCAL: InternalUploadConfig = {
	maxSize: 10,
	allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']
}

function toHex(arrayBuffer: ArrayBuffer): string {
	const view = new DataView(arrayBuffer)
	let hex = ''
	for (let i = 0; i < view.byteLength; i += 4) {
		hex += ('00000000' + view.getUint32(i).toString(16)).slice(-8)
	}
	return hex
}

async function sha256(msg: ArrayBuffer | string): Promise<ArrayBuffer> {
	const data = typeof msg === 'string' ? new TextEncoder().encode(msg) : new Uint8Array(msg)
	return await crypto.subtle.digest('SHA-256', data)
}

async function hmacSha256(key: ArrayBuffer, data: string | ArrayBuffer): Promise<ArrayBuffer> {
	const cryptoKey = await crypto.subtle.importKey(
		'raw',
		key,
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	)
	const enc = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data)
	return await crypto.subtle.sign('HMAC', cryptoKey, enc)
}

function formatAmzDate(date: Date) {
	const yyyy = date.getUTCFullYear().toString()
	const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
	const dd = String(date.getUTCDate()).padStart(2, '0')
	const HH = String(date.getUTCHours()).padStart(2, '0')
	const MM = String(date.getUTCMinutes()).padStart(2, '0')
	const SS = String(date.getUTCSeconds()).padStart(2, '0')
	return {
		short: `${yyyy}${mm}${dd}`,
		long: `${yyyy}${mm}${dd}T${HH}${MM}${SS}Z`
	}
}

function buildObjectKey(filename: string): string {
	const prefix = (R2_CONFIG.keyPrefix || '').replace(/^\/+|\/+$/g, '')
	const ts = Date.now()
	const rand = Math.random().toString(36).slice(2)
	const ext = filename.includes('.') ? filename.split('.').pop()!.toLowerCase() : 'png'
	const key = `${ts}-${rand}.${ext}`
	return prefix ? `${prefix}/${key}` : key
}

// R2 的 S3 兼容路径风格 URL： https://<accountid>.r2.cloudflarestorage.com/<bucket>/<key>
function r2S3Url(accountId: string, bucket: string, key: string) {
	const safeKey = key.replace(/^\/+/, '')
	return `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${encodeURIComponent(safeKey)}`
}

// 公开访问 URL（若提供 publicBaseUrl 优先使用）
function publicUrl(key: string): string {
	if (R2_CONFIG.publicBaseUrl) {
		const base = R2_CONFIG.publicBaseUrl.replace(/\/$/, '')
		return `${base}/${key}`
	}
	// 回退到路径风格 URL（要求开启公共访问或网关）
	return r2S3Url(R2_CONFIG.accountId, R2_CONFIG.bucketName, key)
}

export class ImageUploadService {
	private validateFile(file: File): string | null {
		if (file.size > LOCAL.maxSize * 1024 * 1024) return `文件大小不能超过 ${LOCAL.maxSize}MB`
		if (!LOCAL.allowedTypes.includes(file.type)) return `不支持的文件类型: ${file.type}`
		return null
	}

	private async compressImage(file: File, maxWidth = 1920, quality = 0.8): Promise<File> {
		return new Promise((resolve) => {
			const canvas = document.createElement('canvas')
			const ctx = canvas.getContext('2d')!
			const img = new Image()
			img.onload = () => {
				let { width, height } = img
				if (width > maxWidth) {
					height = (height * maxWidth) / width
					width = maxWidth
				}
				canvas.width = width
				canvas.height = height
				ctx.drawImage(img, 0, 0, width, height)
				canvas.toBlob((blob) => {
					if (blob) resolve(new File([blob], file.name, { type: file.type, lastModified: Date.now() }))
					else resolve(file)
				}, file.type, quality)
			}
			img.src = URL.createObjectURL(file)
		})
	}

	// 生成 SigV4 签名并 PUT 直传
	private async putObjectSigV4(key: string, body: ArrayBuffer, contentType: string): Promise<Response> {
		const method = 'PUT'
		const service = 's3'
		const region = 'auto' // R2 使用 "auto"（R2 S3 API 无 region 的概念，签名中使用 auto）
		const host = `${R2_CONFIG.accountId}.r2.cloudflarestorage.com`
		const url = r2S3Url(R2_CONFIG.accountId, R2_CONFIG.bucketName, key)

		const now = new Date()
		const amz = formatAmzDate(now)
		const credentialScope = `${amz.short}/${region}/${service}/aws4_request`

		const payloadHash = toHex(await sha256(body))

		const headers: Record<string, string> = {
			'host': host,
			'x-amz-content-sha256': payloadHash,
			'x-amz-date': amz.long,
			'content-type': contentType
		}

		// canonical request
		const canonicalHeaders = `content-type:${contentType}\n` +
			`host:${host}\n` +
			`x-amz-content-sha256:${payloadHash}\n` +
			`x-amz-date:${amz.long}\n`
		const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date'
		const canonicalRequest = [
			method,
			`/${R2_CONFIG.bucketName}/${encodeURIComponent(key)}`,
			'', // query
			canonicalHeaders,
			signedHeaders,
			payloadHash
		].join('\n')

		const stringToSign = [
			'AWS4-HMAC-SHA256',
			amz.long,
			credentialScope,
			toHex(await sha256(canonicalRequest))
		].join('\n')

		// derive signing key
		const kDate = await hmacSha256(new TextEncoder().encode('AWS4' + R2_CONFIG.secretAccessKey), amz.short)
		const kRegion = await hmacSha256(kDate, region)
		const kService = await hmacSha256(kRegion, service)
		const kSigning = await hmacSha256(kService, 'aws4_request')
		const signature = toHex(await hmacSha256(kSigning, stringToSign))

		const authorization = `AWS4-HMAC-SHA256 Credential=${R2_CONFIG.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

		return await fetch(url, {
			method,
			headers: {
				...headers,
				'Authorization': authorization
			},
			body
		})
	}

	async uploadImage(file: File, compress = true): Promise<UploadResult> {
		const err = this.validateFile(file)
		if (err) return { success: false, error: err, originalName: file.name, size: file.size }
		try {
			let uploadFile = file
			if (compress && file.size > 1024 * 1024) uploadFile = await this.compressImage(file)

			const key = buildObjectKey(uploadFile.name)
			const buffer = await uploadFile.arrayBuffer()
			const resp = await this.putObjectSigV4(key, buffer, uploadFile.type || 'application/octet-stream')
			if (!resp.ok) {
				return {
					success: false,
					error: `上传失败: ${resp.status} ${resp.statusText}`,
					originalName: file.name,
					size: file.size
				}
			}
			return { success: true, url: publicUrl(key), originalName: file.name, size: file.size }
		} catch (e) {
			return {
				success: false,
				error: e instanceof Error ? e.message : '上传失败',
				originalName: file.name,
				size: file.size
			}
		}
	}
}

export const imageUploadService = new ImageUploadService()

export const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
	const reader = new FileReader()
	reader.onload = () => resolve(reader.result as string)
	reader.onerror = reject
	reader.readAsDataURL(file)
})

export const isImageFile = (file: File): boolean => file.type.startsWith('image/')

export const formatFileSize = (bytes: number): string => {
	if (bytes === 0) return '0 B'
	const k = 1024
	const sizes = ['B', 'KB', 'MB', 'GB']
	const i = Math.floor(Math.log(bytes) / Math.log(k))
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
} 