const express = require('express');
const mongoose = require('mongoose');
const app = express();

// MongoDB URI
const MONGO_URI = 'mongodb+srv://MyDatabase:Cp8rNCfi15IUC6uc@cluster0.kjbloky.mongodb.net/link';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Schema
const LinkSchema = new mongoose.Schema({
  name: String,
  link: { type: String, unique: true } // Optional, but we manually check too
});
const LinkModel = mongoose.model('Link', LinkSchema);

// Middleware
app.use(express.urlencoded({ extended: true }));

// Routes

// Home page
app.get('/', (req, res) => {
  res.send(`
    <h1>📺 Welcome</h1>
    <p>
      <a href="/data">📃 View Iframes</a> |
      <a href="/list">📋 Table View</a> |
      <a href="/add">➕ Add Link</a>
    </p>
  `);
});

// View all data with iframe
app.get('/data', async (req, res) => {
  const all = await LinkModel.find().sort({ _id: -1 });
  let html = '<h2>📺 All Live Feeds</h2>';
  html += `<p><a href="/">🏠 Home</a> | <a href="/add">➕ Add</a> | <a href="/list">📋 Table</a></p><br/>`;
  all.forEach(item => {
    html += `<div style="margin-bottom:20px;">
      <h4>${item.name}</h4>
      <iframe src="${item.link}" width="100%" height="300" frameborder="0" allowfullscreen></iframe>
    </div>`;
  });
  res.send(html);
});

// Table view
app.get('/list', async (req, res) => {
  const all = await LinkModel.find().sort({ _id: -1 });
  let html = `
    <h2>📋 Link Table</h2>
    <p><a href="/">🏠 Home</a> | <a href="/data">📃 View Iframes</a> | <a href="/add">➕ Add</a></p>
    <table border="1" cellpadding="10" cellspacing="0">
      <tr>
        <th>Name</th>
        <th>Link</th>
        <th>Open</th>
      </tr>
  `;
  all.forEach(item => {
    html += `
      <tr>
        <td>${item.name}</td>
        <td>${item.link}</td>
        <td><a href="${item.link}" target="_blank">▶️ Open</a></td>
      </tr>
    `;
  });
  html += '</table>';
  res.send(html);
});

// Add form
app.get('/add', (req, res) => {
  res.send(`
    <h2>➕ Add New Link</h2>
    <form method="POST" action="/add">
      <input type="text" name="name" placeholder="Name" required/><br/><br/>
      <input type="url" name="link" placeholder="https://example.com" required/><br/><br/>
      <button type="submit">Add</button>
    </form>
    <br/>
    <a href="/">🏠 Home</a> | <a href="/data">📃 View</a> | <a href="/list">📋 Table</a>
  `);
});

// Handle form submission
app.post('/add', async (req, res) => {
  const { name, link } = req.body;
  if (!name || !link) return res.send('❌ Name and Link are required!');

  const exists = await LinkModel.findOne({ link });
  if (exists) return res.send('❌ This link already exists!');

  await LinkModel.create({ name, link });
  res.redirect('/list');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Running on http://localhost:${PORT}`));