// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3')
const { Upload } = require('@aws-sdk/lib-storage')
const fs = require('fs')
const path = require('path')

let client = null
let bucket = null

function isR2Enabled() {
  return process.env.PARALLAX_STORAGE === 'r2' &&
    process.env.R2_ENDPOINT &&
    process.env.R2_ACCESS_KEY &&
    process.env.R2_SECRET_KEY
}

function getClient() {
  if (!client) {
    client = new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY,
        secretAccessKey: process.env.R2_SECRET_KEY,
      },
    })
    bucket = process.env.R2_BUCKET || 'parallax-uploads'
  }
  return client
}

async function uploadToR2(localFilePath, storageKey, contentType) {
  const s3 = getClient()
  const fileStream = fs.createReadStream(localFilePath)
  const stat = fs.statSync(localFilePath)

  // Use multipart upload for files > 50MB
  if (stat.size > 50 * 1024 * 1024) {
    const upload = new Upload({
      client: s3,
      params: {
        Bucket: bucket,
        Key: storageKey,
        Body: fileStream,
        ContentType: contentType || 'application/octet-stream',
      },
      partSize: 10 * 1024 * 1024,
    })
    await upload.done()
  } else {
    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      Body: fs.readFileSync(localFilePath),
      ContentType: contentType || 'application/octet-stream',
    }))
  }

  return { storageKey, size: stat.size }
}

async function streamFromR2(storageKey) {
  const s3 = getClient()
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: storageKey }))
  return {
    body: res.Body,
    contentType: res.ContentType,
    contentLength: res.ContentLength,
  }
}

async function deleteFromR2(storageKey) {
  const s3 = getClient()
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: storageKey }))
}

// Deletes keys a few at a time. Returns the keys that could not be deleted
// (deleting a key that is already gone counts as success).
async function deleteManyFromR2(storageKeys) {
  const failed = []
  const keys = [...new Set(storageKeys)]
  for (let i = 0; i < keys.length; i += 10) {
    const batch = keys.slice(i, i + 10)
    const results = await Promise.allSettled(batch.map(key => deleteFromR2(key)))
    results.forEach((r, j) => { if (r.status === 'rejected') failed.push(batch[j]) })
  }
  return failed
}

async function listR2Keys(prefix) {
  const s3 = getClient()
  const keys = []
  let ContinuationToken
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken }))
    for (const obj of res.Contents || []) keys.push(obj.Key)
    ContinuationToken = res.IsTruncated ? res.NextContinuationToken : undefined
  } while (ContinuationToken)
  return keys
}

async function putBufferToR2(storageKey, buffer, contentType) {
  const s3 = getClient()
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: storageKey,
    Body: buffer,
    ContentType: contentType || 'application/octet-stream',
  }))
  return { storageKey, size: buffer.length }
}

module.exports = { isR2Enabled, uploadToR2, streamFromR2, deleteFromR2, deleteManyFromR2, listR2Keys, putBufferToR2 }
