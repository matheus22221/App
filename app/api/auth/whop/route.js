// app/api/auth/whop/route.js
import { NextResponse } from 'next/server';
import { WhopSDK } from '@whop-apps/sdk';

export async function POST(req) {
  try {
    const { code, redirectUri } = await req.json();

    if (!code || !redirectUri) {
      return NextResponse.json({ error: 'Missing code or redirectUri' }, { status: 400 });
    }

    const whopSDK = new WhopSDK({
      appId: process.env.WHOP_APP_ID,
      appSecret: process.env.WHOP_APP_SECRET,
    });

    const tokenResponse = await whopSDK.exchangeCodeForToken({ code, redirectUri });
    const user = await whopSDK.getCurrentUser(tokenResponse.access_token);

    return NextResponse.json({ success: true, user, token: tokenResponse.access_token });
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
