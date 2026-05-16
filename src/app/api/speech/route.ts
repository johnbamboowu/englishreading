import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// 讯飞语音听写 WebSocket 鉴权 URL 生成
export async function GET(request: NextRequest) {
  const appId = process.env.XUNFEI_APP_ID;
  const apiSecret = process.env.XUNFEI_API_SECRET;
  const apiKey = process.env.XUNFEI_API_KEY;

  if (!appId || !apiSecret || !apiKey) {
    return NextResponse.json({ error: "讯飞 API 密钥未配置" }, { status: 500 });
  }

  // WebSocket 地址
  const host = "iat-api.xfyun.cn";
  const path = "/v2/iat";
  const url = `wss://${host}${path}`;

  // 生成鉴权参数
  const now = Math.floor(Date.now() / 1000);
  const date = new Date(now * 1000).toUTCString();

  const signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${path} HTTP/1.1`;
  const signature = crypto
    .createHmac("sha256", apiSecret)
    .update(signatureOrigin)
    .digest("base64");

  const authorizationOrigin = `api_key="${apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`;
  const authorization = Buffer.from(authorizationOrigin).toString("base64");

  const authUrl = `${url}?authorization=${authorization}&date=${date}&host=${host}`;

  return NextResponse.json({
    url: authUrl,
    appId,
  });
}