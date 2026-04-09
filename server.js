const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.static(path.join(__dirname, 'build')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

const PORT = process.env.PORT || 7705;
app.listen(PORT, () => {
    console.log(`Leaderboard MFE server listening on port ${PORT}`);
});
