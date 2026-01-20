require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());
const JWT_SECRET = process.env.JWT_SECRET;

const {validateTodo} = require("./middleware")
const { signupSchema, loginSchema } = require("./Validators/auth.validator")
const { equal } = require("assert");
const User = require("./Models/User");
const { Todo } = require("./Models/Db");
const { createTodo } = require("./Validators/todo.validator");
const MONGODB_URL = process.env.MONGODB_URL;

async function connectDB(){
    try{
        await mongoose.connect(MONGODB_URL);
        console.log("MongoDB connected");
       }catch(err){
        console.log("MongoDB isn't connected");
       }
    }
connectDB();

//SIGNUP ROUTE

app.post("/signup",async(req,res)=>{
    try{
    const validatedData = signupSchema.safeParse(req.body);
    if(!validatedData.success){
        return res.status(400).json({
            success:false,
            error: "Invalid credentials"
        })
    }
    const { name,email,password } = validatedData.data;
     
    const existingUser = await User.findOne({email});
    if(existingUser){
        return res.status(409).json({
            success:false,
            error:"The email already exists"
        })
    }
    
    const hashedPassword = await bcrypt.hash(password,10);
    const user = await User.create({
        name,
        email,
        password:hashedPassword
    })
    
    res.status(201).json({
      name: user.name,
      email: user.email,
      message:"User registered successfully",

    
    })
    }
    catch(error){
        if(error.name === "ZodError"){
            return res.status(400).json({
                success:false,
                error:"Invalid credentials"
            })
        }
        return res.status(500).json({
            success:false,
            error:"Issue in Server"
        })
    }
})

//LOGIN ROUTE

app.post("/login",async(req,res)=>{
    try{
       const validatedData = loginSchema.safeParse(req.body);
       if(!validatedData.success){
        return res.status(400).json({
            success:false,
            message:"Invalid credentials"
        })
       }
       const { email, password} = validatedData.data;

       const existingUser = await User.findOne({email})
       if(!existingUser){
        return res.status(401).json({
            success: false,
            error:"User doesn't exists"
        });
       }

       const isPasswordCorrect = await bcrypt.compare(password,existingUser.password);
       if(!isPasswordCorrect){
        return res.status(401).json({
            success: false,
            error:"Invalid credentials"
        });
       }

       const token = jwt.sign({
        userId: existingUser.id,
        email: existingUser.email
       },JWT_SECRET,{
        expiresIn:"1h"
       });
       
       return res.status(200).json({
        success: true,
        message:"Login Successful",
        token:token
       });
    }catch(error){
        console.log(error);
        return res.status(500).json({
            success:true,
            error: "Issue in server"
        })
    }
})


// SEE YOUR PROFILE

app.get("/me",validateTodo,async(req,res)=>{
    try{
        const userId = req.user.userId;
        const user = await User.findById(userId).select("-password -__v");

        if(!user){
            return res.status(404).json({
                success:false,
                error: "User not found"
            })
        }

        return res.status(200).json({
            success:true,
            user
        })
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            error:"Server error"
        })
    }
})



// POST TODOS


app.post("/todos",validateTodo, async(req,res)=>{
    try{
        const validatedData = createTodo.safeParse(req.body);
        if(!validatedData.success){
            return res.status(400).json({
                success:false,
                error:"Invalid todo data"
            });
        }
        const { title, description } = validatedData.data;
        const userId = req.user.userId;

        const todo = await Todo.create({
            title,
            description,
            userId
        });


        return res.status(201).json({
            success:true,
            message:"Todo created successfully",
            todo
        });
       }catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            error:"Server error"
        });
    }
});


// SEE WHAT YOU HAVE CREATED


app.get("/todos",validateTodo,async(req,res)=>{
    try{
        const userId = req.user.userId;
        const todos = await Todo.find({userId}).select("-__v");
        return res.status(200).json({
            success: true,
            todos
        });
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            error: "Server error"
        });
    }
});



app.put("/todos/:id",validateTodo,async(req,res)=>{
    try{
        const todoId = req.params.id;
        const userId = req.user.userId;

        const updatedTodo = await Todo.findOneAndUpdate({
            _id: todoId, userId},req.body,{new:true}).select("-__v");
    
    if(!updatedTodo){
        return res.status(404).json({
            success: false,
            error: "Todo not found or not authorized"
        });
       }
    return res.status(200).json({
        success:true,
        message: "Todo updated",
        todo: updatedTodo
      })
     }catch(error){
        console.error(error);
        return res.status(500).json({
        success: false,
        error: "Server error"
    });
}
});

app.delete("/todos/:id",validateTodo, async(req,res)=>{
    try{
        const todoId = req.params.id;
        const userId = req.user.userId;

        const deleteTodo = await Todo.findOneAndDelete({
            _id:todoId,userId
        });

        if(!deleteTodo){
            return res.status(404).json({
                success:false,
                error: "Todo not found or not authorized"
            });
        }

        return res.status(200).json({
            success:true,
            error:"Todo deleted successfully"
        });
    }catch(error){
        console.error(error);
        return res.status(500).json({
            success:false,
            error:"Server error"
        });
    }
})

app.listen(process.env.PORT || 3000,()=>{
    console.log("Server is running");
})






