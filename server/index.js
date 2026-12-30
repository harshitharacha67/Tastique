// Runs Tastique on your own computer or any Node host
import fs from 'node:fs'
import express from 'express'

// Read settings from .env, if there is one (see .env.example)
if (fs.existsSync('.env')) process.loadEnvFile('.env')
const { default: app } = await import('./app.js')

app.use(express.static('dist'))
app.listen(process.env.PORT || 3001, () => console.log('Tastique API on port ' + (process.env.PORT || 3001)))
