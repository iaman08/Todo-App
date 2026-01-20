const jwt = require("jsonwebtoken")
const JWT_SECRET = process.env.JWT_SECRET;

function validateTodo(req,res,next){
    const validateHeader = req.headers.authorization;

    if(!validateHeader){
        return res.status(401).json({
            success: false,
            error: "Token missing"
        });
    }

    const token = validateHeader.split(" ")[1];

    try{
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }catch(error){
        return res.status(401).json({
            success:false,
            error: "Invalid or expired token"
        });
    }
}

module.exports = { validateTodo };















