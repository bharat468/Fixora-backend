import User from '../models/User.js';
import Provider from '../models/Provider.js';
import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, phone: user.phone, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

export const register = async (req, res) => {
  try {
    console.log('Registration request:', req.body);
    let { name, phone, pin, role } = req.body;

    // Trim inputs
    name = name?.trim();
    phone = phone?.trim();

    // Validation
    if (!name || !phone || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, phone, and PIN are required' 
      });
    }

    // Validate name (2-50 characters, letters and spaces only)
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name must be between 2 and 50 characters' 
      });
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name can only contain letters and spaces' 
      });
    }

    // Validate phone (must be 10 digits, starts with 6-9)
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number must be exactly 10 digits' 
      });
    }

    if (!/^[6-9]/.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number must start with 6, 7, 8, or 9' 
      });
    }

    // Validate PIN (must be 4 digits)
    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN must be exactly 4 digits' 
      });
    }

    // Check for weak PINs
    const weakPins = ['0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '1234', '4321', '1122', '2211'];
    if (weakPins.includes(pin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN is too weak. Please choose a stronger PIN' 
      });
    }

    // Check if user exists
    const existingUser = await User.findByPhone(phone);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Phone number already registered' });
    }

    // Create user
    const user = await User.create({ name, phone, pin, role });
    const token = generateToken(user);

    console.log('User created successfully:', user.id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user, token }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Registration failed' 
    });
  }
};

export const login = async (req, res) => {
  try {
    let { phone, pin } = req.body;

    // Trim inputs
    phone = phone?.trim();

    // Validation
    if (!phone || !pin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone and PIN are required' 
      });
    }

    // Validate phone format
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid phone number format' 
      });
    }

    // Validate PIN format
    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid PIN format' 
      });
    }

    // Find user
    const user = await User.findByPhone(phone);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid phone number or PIN' });
    }

    // Check PIN
    const isMatch = await User.comparePin(pin, user.pin);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid phone number or PIN' });
    }

    const token = generateToken(user);
    const { pin: _, ...userWithoutPin } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: { user: userWithoutPin, token }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPin = async (req, res) => {
  try {
    // SECURITY WARNING: This endpoint currently allows anyone to reset a PIN 
    // if they know the phone number. In a production environment, this MUST 
    // be secured with OTP verification or old PIN verification.
    let { phone, newPin } = req.body;

    // Trim inputs
    phone = phone?.trim();

    // Validation
    if (!phone || !newPin) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone and new PIN are required' 
      });
    }

    // Validate phone format
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid phone number format' 
      });
    }

    // Validate PIN (must be 4 digits)
    if (!/^\d{4}$/.test(newPin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN must be exactly 4 digits' 
      });
    }

    // Check for weak PINs
    const weakPins = ['0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '1234', '4321', '1122', '2211'];
    if (weakPins.includes(newPin)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PIN is too weak. Please choose a stronger PIN' 
      });
    }

    // Check if user exists
    const user = await User.findByPhone(phone);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Phone number not registered' });
    }

    // Update PIN
    const updatedUser = await User.updatePin(phone, newPin);

    res.json({
      success: true,
      message: 'PIN reset successful',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('PIN reset error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'PIN reset failed' 
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const providerProfile = user?.role === 'provider'
      ? await Provider.getByUserId(req.user.id)
      : null;

    res.json({
      success: true,
      data: {
        ...user,
        providerProfile
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
