import mongoose from 'mongoose';
import { User } from './models.js';

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate({ email: process.argv[2]?.toLowerCase() ?? '' }, { role: 'admin' });
console.log(user ? 'Done. Log in again to use admin access.' : 'No user with that email');
await mongoose.disconnect();
