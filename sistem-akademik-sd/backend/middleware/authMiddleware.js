const jwt = require('jsonwebtoken');

// Menyimpan daftar token yang sudah logout (blacklist)
const blacklistedTokens = new Set();

const addToBlacklist = (token) => {
  blacklistedTokens.add(token);
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  // Tolak request jika token sudah pernah digunakan untuk logout
  if (blacklistedTokens.has(token)) {
    return res.status(401).json({ message: 'Sesi telah berakhir (sudah logout). Silakan login kembali.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Anda tidak memiliki hak akses untuk fitur ini.' });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles, addToBlacklist };