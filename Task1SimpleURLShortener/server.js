import express, { urlencoded } from "express";
import tinyurl from "tinyurl-api";
// import Shorturly from "shorturly"
import Database from 'better-sqlite3'

const db = new Database('./url_data.db')

db.exec(`
    CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY,
        original STRING NOT NULL,
        shortened STRING NOT NULL 
    );
`)

const app = express()

app.set('view engine', 'ejs');

app.use(express.static("public"))

app.use(express.urlencoded({ extended: true }))
    
const PORT = 8000

app.use((req, res, next) => {
    res.locals.errors = []
    res.locals.originalURL = null
    res.locals.shortenedURL = null

    next()
})

app.get('/', (req, res) => {
    res.render('index')
})

app.post('/', async (req, res) => {
    const originalURL = req.body.fullURL

    const shortenedURL = await tinyurl(originalURL)
    
    const insertStmt = db.prepare('INSERT INTO urls (original, shortened) VALUES (?, ?)')
    insertStmt.run(originalURL, shortenedURL)

    res.render('index', { originalURL, shortenedURL})
    // res.send('Shorten URL')
    // res.redirect(url)
})

app.listen(PORT, () => {
    console.log('Server Running PORT: ' + PORT)
})