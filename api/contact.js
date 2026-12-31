const recipient = 'aayushsingla27@gmail.com'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({error: 'Method not allowed'})
  }

  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({error: 'Email delivery is not configured yet'})
  }

  let body
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({error: 'Invalid request'})
  }

  const name = String(body?.name ?? '').trim()
  const sender = String(body?.email ?? '').trim().toLowerCase()
  const teamSize = String(body?.teamSize ?? '').trim()
  const message = String(body?.message ?? '').trim()

  if (body?.website || !name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender)) {
    return res.status(400).json({error: 'Please complete the form with a valid email address'})
  }

  if (name.length > 90 || sender.length > 200 || message.length > 1100) {
    return res.status(400).json({error: 'One or more fields are too long'})
  }

  const content = [
    `Name: ${name}`,
    `Email: ${sender}`,
    `Team size: ${teamSize || 'Not specified'}`,
    '',
    message,
  ].join('\n')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'Aayush Singla Portfolio <onboarding@resend.dev>',
      to: [recipient],
      reply_to: sender,
      subject: `New portfolio enquiry from ${name}`,
      text: content,
      html: `<p><strong>Name</strong><br>${escapeHtml(name)}</p><p><strong>Email</strong><br>${escapeHtml(sender)}</p><p><strong>Team size</strong><br>${escapeHtml(teamSize || 'Not specified')}</p><p><strong>Project details</strong><br>${escapeHtml(message).replaceAll('\n', '<br>')}</p>`,
    }),
  })

  if (!response.ok) {
    console.error('Resend rejected contact email', await response.text())
    return res.status(502).json({error: 'Email delivery failed'})
  }

  return res.status(200).json({ok: true})
}
