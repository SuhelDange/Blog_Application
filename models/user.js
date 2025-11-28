const { randomBytes, createHmac } = require("crypto");
const crypto= require("crypto");
const {Schema, model} = require("mongoose");
const { createTokenForUser } = require("../services/authentication");

const userSchema = new Schema({
    fullName:{
        type: String,
        required:true,
    },
    email:{
        type: String,
        unique: true,
    }, 
    salt:{
        type: String,
    },
    password:{
        type: String,
        
    },
    profileImageURL:{
        type:String,
        default:"/public/user-avatar.png",
    },
    role:{
      type: String,
      enum:["USER","ADMIN"],
      default:"USER",
    },
},
 {timestamps: true}
);

userSchema.pre("save",function(next) {
    const user= this;
    // console.log("User Password Before Hashing:", user.password);
    if(!user.isModified("password")) return;

    const salt =randomBytes(16).toString();
    const hashedPassword = createHmac("sha256",salt)
    .update(user.password)
    .digest("hex");

    this.salt= salt;
    this.password= hashedPassword;

    next();
});

//for Signin used virtual function of mongodb
userSchema.static("matchPasswordAndGenerateToken", async function(email,password) {
   const user= await this.findOne({email});
   if(!user) throw new Error("User not found!");
 
   const salt = user.salt;
   const hashedPassword= user.password;

   const userProvidedHash=createHmac("sha256",salt)
   .update(password)
   .digest("hex");
   
   if(hashedPassword !== userProvidedHash)
    throw new Error("Incorrect Password");
    const token = createTokenForUser(user);
    return token;    
});


const User= model("user", userSchema);

module.exports= User;