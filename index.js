  const path= require("path");
  const express = require("express");
  const mongoose= require("mongoose");
  const userRoute= require("./routes/user");
  const cookieParser = require("cookie-parser");
  const { checkForAuthenticationCookie } = require("./middlewares/authentication");
  const BlogRoute= require("./routes/blog");

  const Blog= require("./models/blog");

  
  const app= express();// here express is like-> Blueprint And app is like-> Instance
  const PORT=8000;

  //establish connection btwn nodejs and mongodb
  mongoose.connect("mongodb://127.0.0.1:27017/AnantaBlog")
  .then((e)=> console.log("Mongodb Connected!"));

  app.set("view engine","ejs");
  app.set("views",path.resolve("./views"));

  //Middleware to parse JSON requests
  app.use(express.json());
  app.use(express.urlencoded({extended:true}));
  app.use(cookieParser());
  app.use(checkForAuthenticationCookie("token"));
// Serve static files from 'public'
app.use(express.static(path.join(__dirname, 'public')));

  app.get("/",async(req,res)=>{
     const allBlogs= await Blog.find({});
    res.render("home", {
    user:req.user,
    blogs:allBlogs,  //req.user is an object that contains the currently logged-in user's details. (req.user )is undefined (not logged in) → Show Login + Signup buttons
    });
  });

  app.use("/user",userRoute); //"/user" → This sets the base path for all routes inside userRoute.
  app.use("/blog",BlogRoute);


  app.listen(PORT,()=> console.log(`Server Started at PORT: ${PORT}`));





  //req technolgies for BLOG applkication
  //1) JWT tokens
  //2) cookie parser, bootstrap etc
  //3 OPEN APP WITH http://localhost:8000/ to show someone