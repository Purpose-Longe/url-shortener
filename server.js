const express = require("express")
const fs = require("fs")
const app = express()

app.use(express.json())

const PORT = process.env.PORT || 3000

let urlStore = {}

function loadData() {
  try {
    const data = fs.readFileSync("data.json", "utf-8")
    const parsed = JSON.parse(data)
    parsed.forEach(link => {
      urlStore[link.code] = link
    })
  } catch (err) {}
}

loadData()

let saveTimeout = null

function bufferedSave() {
  if (saveTimeout) return
  saveTimeout = setTimeout(() => {
    const dataArray = Object.values(urlStore)
    fs.writeFileSync("data.json", JSON.stringify(dataArray, null, 2))
    saveTimeout = null
  }, 2000)
}

function getDeviceType(userAgent) {
  if (!userAgent) return "Desktop"
  const ua = userAgent.toLowerCase()
  if (ua.includes("mobile")) return "Mobile"
  return "Desktop"
}

app.post("/shorten", (req, res) => {
  const { originalUrl } = req.body

  if (!originalUrl) {
    return res.status(400).json({ message: "URL is required" })
  }

  const code = Math.random().toString(36).substring(2, 8)

  const newLink = {
    code,
    originalUrl,
    createdAt: new Date().toISOString(),
    clicks: 0,
    isDeleted: false,
    clickLogs: []
  }

  urlStore[code] = newLink

  bufferedSave()

  return res.status(201).json({
    shortUrl: `${req.protocol}://${req.get("host")}/${code}`
  })
})

app.get("/:code", (req, res) => {
  const { code } = req.params
  const link = urlStore[code]

  if (!link || link.isDeleted) {
    return res.status(404).json({ message: "Link not found or expired" })
  }

  const device = getDeviceType(req.headers["user-agent"])

  link.clicks += 1
  link.clickLogs.push({
    device,
    timestamp: new Date().toISOString()
  })

  link.isDeleted = true

  bufferedSave()

  return res.redirect(302, link.originalUrl)
})

app.get("/:code/report", (req, res) => {
  const { code } = req.params
  const link = urlStore[code]

  if (!link) {
    return res.status(404).json({ message: "Link not found" })
  }

  const deviceBreakdown = {
    Mobile: 0,
    Desktop: 0
  }

  link.clickLogs.forEach(log => {
    if (deviceBreakdown[log.device] !== undefined) {
      deviceBreakdown[log.device]++
    }
  })

  return res.json({
    originalUrl: link.originalUrl,
    createdAt: link.createdAt,
    totalClicks: link.clicks,
    isDeleted: link.isDeleted,
    deviceBreakdown
  })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})