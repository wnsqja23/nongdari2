import { put } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { team, stage, station, dataUrl } = req.body || {};

    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image')) {
      return res.status(400).json({ error: '이미지 데이터가 없습니다.' });
    }

    const base64 = dataUrl.split(',')[1];
    const buffer = Buffer.from(base64, 'base64');

    const safeTeam = String(team || '팀').replace(/[^\w가-힣]/g, '');
    const safeStage = String(stage || '0').padStart(2, '0');
    const safeStation = String(station || '').replace(/[^\w가-힣]/g, '');
    const filename = `${safeTeam}/${safeStage}-${safeStation}-${Date.now()}.jpg`;

    const blob = await put(filename, buffer, {
      access: 'public',
      contentType: 'image/jpeg',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    return res.status(200).json({ ok: true, url: blob.url, pathname: blob.pathname });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || '업로드 실패' });
  }
}
