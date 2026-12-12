import jwt from 'jsonwebtoken';

const protect = (req, res, next) => {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    req.user = { id };
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
};

export default protect;
