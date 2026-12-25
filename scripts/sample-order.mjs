import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { writeFile } from 'node:fs/promises'
const doc = await PDFDocument.create()
const page = doc.addPage([600, 510])
const regular = await doc.embedFont(StandardFonts.Helvetica)
const bold = await doc.embedFont(StandardFonts.HelveticaBold)
const dark = rgb(0.2, 0.12, 0.19)
const orange = rgb(0.7, 0.25, 0.1)
function line(y, text, size = 15, font = regular, color = dark) {
  page.drawText(text, { x: 40, y, size, font, color })
}
line(454, 'AAZMAA    /    FICTIONAL ORDER    /    014', 12, bold, orange)
line(396, 'Festival print shop', 29, bold)
line(360, 'Job request', 15, bold, orange)
line(330, 'Print 500 posters for the town festival before the shop closes.')
line(275, 'Operator notes', 15, bold, orange)
line(244, 'I asked if the venue had confirmed the event date in writing.')
line(219, 'It was still uncertain, so I left the date panel blank.')
line(194, 'We filled it in later and avoided wasting 500 posters.')
line(138, 'When the date is confirmed in writing, I print it straight away.')
line(113, 'That saves the extra finishing step.')
line(45, 'Training sample only. No real customer information.', 11, bold)
await writeFile('public/practice-order.pdf', await doc.save())
