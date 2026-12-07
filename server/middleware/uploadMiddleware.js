
const multer = require('multer')
const path = require('path')

const allowedTypes = [
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.jpg',
  '.jpeg',
  '.png',
]

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      '-' +
      Math.round(Math.random() * 1e6) +
      path.extname(file.originalname)

    cb(null, uniqueName)
  },
})

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase()

  if (allowedTypes.includes(extension)) {
    cb(null, true)
  } else {
    cb(new Error('Unsupported file type. Please upload PDF, Word, PowerPoint, Excel, JPG or PNG files.'))
  }
}

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter,
})

module.exports = upload
