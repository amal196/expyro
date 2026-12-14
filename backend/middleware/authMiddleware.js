import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  let id;
  try {
    ({ id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET));
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }
  // A deleted account must stop working even if its cookie has not expired.
  if (!(await User.exists({ _id: id }))) return res.status(401).json({ message: 'Please log in' });
  req.user = { id };
  next();
};

export default protect;
