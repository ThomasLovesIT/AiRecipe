import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import bcrypt from 'bcryptjs'


const generateToken = (id) => {
    if(!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not defined')
    }
    return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: '30d'})
}



export async function register(req, res, next) {
try{

  const {username, email, password } = req.body

        if(!username || !email || !password){
     return   res.status(400).json({message: 'All fields are required'})
    }

    const userExists = await User.findOne({email})

    if(userExists){
        return res.status(400).json({message: 'User already exists'})
    }

    const user = await User.create({
        username,
        email,
        password
    })

    if(!user){
        return res.status(400).json({message: 'Invalid user data'})
    }

    const token = generateToken(user._id)

    res.status(201).json({
        success:true,
        _id: user._id,
        username: user.username,
        tokenAuthoritizaton: token

    })
} catch (error) {
    console.error("Register Error:", error); // This prints the REAL error in your terminal
        
    // Send a 500 error directly instead of using next(error)
    res.status(500).json({ 
        success: false, 
        message: error.message || 'Server Error during registration' 
    });
}
}

export async function login(req, res, next) {
try{
    const {email, password} = req.body

    if(!email || !password){
        return   res.status(400).json({message: 'All fields are required'})
    }

    const user = await User.findOne({email}).select('+password')
    if(!user){
        return  res.status(400).json({message: 'Invalid credentials'})
    }

    const isMatch = await bcrypt.compare(password,user.password)

    if(!isMatch){
        return  res.status(400).json({message: 'Invalid credentials'})
    }

    const token = generateToken(user._id)

    res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            createdAt: user.createdAt,
          },
          token,
          message: 'Success login'
        },
    })
}catch (error) {
    next(error)
}
}