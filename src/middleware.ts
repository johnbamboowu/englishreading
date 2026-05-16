import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 修复 FC HTTP 触发器默认 Content-Disposition: attachment 的问题
// 强制 HTML 响应使用 inline，让浏览器正常渲染页面
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("Content-Disposition", "inline");
  return response;
}
