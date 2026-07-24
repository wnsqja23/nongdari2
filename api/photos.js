import { list } from '@vercel/blob';

export default async function handler(req, res) {
  const key = req.query.key;

  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: '암호가 올바르지 않습니다.' });
  }

  try {
    const { blobs } = await list({ token: process.env.BLOB_READ_WRITE_TOKEN });

    const items = blobs.map((b) => {
      // pathname 형식: 팀명/스테이지-장소명-타임스탬프.jpg
      const [team, rest] = b.pathname.split('/');
      const [stage, ...stationParts] = (rest || '').split('-');
      const station = stationParts.slice(0, -1).join('-') || rest;

      return {
        team: team || '미상',
        stage: stage || '',
        station,
        url: b.url,
        uploadedAt: b.uploadedAt,
        size: b.size,
        pathname: b.pathname,
      };
    }).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    return res.status(200).json({ items });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || '목록을 불러오지 못했습니다.' });
  }
}
