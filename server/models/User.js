const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username:{type:String,required:true,unique:true,trim:true},
    email:   {type:String,required:true,unique:true,trim:true},
    password:{type:String,required:true},

    xp:{type:Number,default:0},
    level:{type:Number,default:1},

    tasksCompleted: {type:Number,default:0},
    tasksCreated:   {type:Number,default:0},
},{timestamps:true})

// Auto-calculate level from XP
userSchema.methods.calculateLevel = function () {
  this.level = Math.floor(this.xp / 100) + 1;
};

module.exports = mongoose.model('User', userSchema);