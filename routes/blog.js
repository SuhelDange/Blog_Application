const {Router} = require("express");
const multer= require("multer");
const router= Router();
const path= require("path");

const Blog= require("../models/blog");
const Comment= require("../models/comment");

//This initializes a storage engine using multer.diskStorage(),
// which allows you to store uploaded files on disk (instead of memory).
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, path.resolve(`./public/uploads/`));
    },
    filename: function (req, file, cb) {
      const filename =`${Date.now()} - ${file.originalname}`
      cb(null, filename);
    },
  });
  
  const upload = multer({ storage: storage })


router.get("/add-new", (req,res)=>{
    return res.render("addBlogs",{
        user: req.user,
    });
});


//this route created to view button on homepage (card) so thats why we created this route
const mongoose = require("mongoose");

router.get("/:id", async (req, res) => {
  try {
    const blogId = req.params.id.trim();  // Trim spaces if necessary

    // Validate if blogId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ message: "Invalid Blog ID" });
    }

    // Fetch the blog and log it
    const blog = await Blog.findById(blogId).populate("createdBy");
    console.log("Fetched Blog:", blog);

    // Fetch the comments associated with the blog
    const comments = await Comment.find({ blogId }).populate("createdBy");
    console.log("Fetched Comments:", comments);

    // Handle case when blog is not found
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // Render the blog and comments on the page
    return res.render("blog", {
      user: req.user,
      blog,
      comments,  // Pass the comments to the view
    });

  } catch (error) {
    console.error("Error fetching blog or comments:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});


//this route created to upload comment on blog
router.post("/comment/:blogId", async (req, res) => {
   await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id,
  });

  return res.redirect(`/blog/${req.params.blogId}`);
});




//this route created to upload coverImage
router.post("/", upload.single("coverImage"), async(req,res)=>{
    const {title, body} = req.body
   const blog= await Blog.create({
        body,
        title,
        createdBy: req.user._id,
        coverImageURL: `/uploads/${req.file.filename}`,  
    });
    return res.redirect(`/blog/${blog._id}`);
});



module.exports= router;



//explaination
// coverImageURL: `/uploads/${req.file.filename}`, 
// =>  /uploads/ → The directory where images are stored.
// req.file.filename → The name of the uploaded file, usually assigned by Multer (a middleware for handling file uploads in Node.js).