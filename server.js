const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Data Store
let diaries = [
  {
    "diary_id": "BA23617D-42DA-8C4A-F569-C1915B9B55B1",
    "diary_title": "Brushstrokes of Time",
    "diary_main_text": "resources/Musee d Orsay/d1.json",
    "diary_upload_datetime": "2023-03-01 12:30:30",
    "diary_image": "resources/Musee d Orsay/1.jpg",
    "diary_upload_username": "Zachary Butler"
  },
  {
    "diary_id": "17B9C94E-F829-6088-FA92-9A07EEA00A8E",
    "diary_title": "Journey Through the Splendor of French Art",
    "diary_main_text": "resources/Musee d Orsay/d2.json",
    "diary_upload_datetime": "2023-04-25 09:50:30",
    "diary_image": "resources/Musee d Orsay/3.jpg",
    "diary_upload_username": "Jake Clarke"
  }
];

let favorites = [];

for (let i = 3; i <= 32; i++) {
  diaries.push({
    "diary_id": `DUMMY-ID-${i.toString().padStart(4, '0')}`,
    "diary_title": `Dummy Diary Entry ${i}`,
    "diary_main_text": `resources/Dummy/d${i}.json`,
    "diary_upload_datetime": `2024-01-${(i % 28 + 1).toString().padStart(2, '0')} 10:00:00`,
    "diary_image": `resources/Dummy/${i}.jpg`,
    "diary_upload_username": `User ${i}`
  });
}

// [USER] SIGN IN OR SIGN UP
// POST /api/users/signin
app.post('/api/users/signin', (req, res) => {
  const { userEmailAddress, userPassword } = req.body;
  
  if (userEmailAddress && userPassword && userPassword.length >= 6) {
    return res.json({
      "msg": "Sign in successful",
      "data": {
        "auth_token": "VS0Z7OR9ZTGYQTTJ4A5RCR4S6"
      }
    });
  }
  
  res.status(400).json({ msg: "Invalid credentials. Password must be at least 6 characters." });
});

// [DIARY] GET ALL DIARIES
// GET /api/diary
app.get('/api/diary', (req, res) => {
  res.json({
    "msg": "Success",
    "data": diaries
  });
});

// [FAVORITE] GET MY ALLFAVORITES
// GET /api/diary/collection
app.get('/api/diary/collection', (req, res) => {
  const token = req.headers['auth_token'];
  if (!token) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  res.json({
    "msg": "Success",
    "data": favorites
  });
});

// [FAVORITE] INSERT NEW FAVORITE
// PUT /api/diary/collection
app.put('/api/diary/collection', (req, res) => {
  const token = req.headers['auth_token'];
  if (!token) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  const { diary_id } = req.body;
  if (!diary_id) {
    return res.status(400).json({ msg: "diary_id is required" });
  }
  
  // Check if diary exists
  const diaryExists = diaries.find(d => d.diary_id === diary_id);
  
  // Format current datetime "YYYY-MM-DD HH:mm:ss"
  const now = new Date();
  const datetime = now.toISOString().replace('T', ' ').substring(0, 19);
  
  // Create favorite entry; add full data if document expects it 
  // Document specifies: "data": { "diary_id": "...", "favorite_datetime": "..." } in one of the successful responses?
  // Wait, for PUT, doc says msg: "Success". No data field shown but let's just make sure list returns right.
  const newFavorite = {
    "diary_id": diary_id,
    "favorite_datetime": datetime
  };
  
  const existing = favorites.find(f => f.diary_id === diary_id);
  if (!existing) {
    favorites.push(newFavorite);
  }

  res.json({
    "msg": "Success"
  });
});

// [RESOURCES] VISIT USER AGREEMENT
// GET /api/user-agreement
app.get('/api/user-agreement', (req, res) => {
  res.send(`
    <html>
      <head><title>User Agreement</title></head>
      <body>
        <h1>User Agreement</h1>
        <p>This is the user agreement terms and conditions.</p>
      </body>
    </html>
  `);
});

// [RESOURCES] GET RESOURCE FILE
// Catch-all for /api
app.use('/api', (req, res) => {
  const reqPath = req.path; // e.g., /resources/Musee d Orsay/d1.json
  
  if (reqPath && reqPath.endsWith('.json')) {
     return res.json({ msg: `Dummy read of ${reqPath}` });
  }

  res.send(`Serving resource: ${reqPath}`);
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
