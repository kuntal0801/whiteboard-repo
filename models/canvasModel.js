const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

// canvas schema
const canvasSchema = new mongoose.Schema({
    uuid: {
        type: String,
        default: uuidv4, // automatically generate a unique UUID
        unique: true,
        index: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    elements: [{
        type: mongoose.Schema.Types.Mixed, // list of mixed elements (shapes, text, images, etc.)
    }],
    shared_with: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, {
    timestamps: true
});

// Get all canvases for a user (owned and shared)
canvasSchema.statics.getCanvasesByUser = async function(email){
    try {
        const user = await mongoose.model('User').findOne({ email });
        if (!user) return new Error('User not found');

        const canvases = await this.find({
            $or: [{ owner: user._id }, { shared_with: user._id }]
        }).select('uuid name owner shared_with createdAt updatedAt');;

        return canvases;
    } catch (error) {
        return new Error('Error fetching canvases');
    }
}

// Create a canvas for a user with a given email
canvasSchema.statics.createCanvasForUser = async function(email, name, elements = []) {
    try {
        const user = await mongoose.model('User').findOne({ email });
        if (!user) return new Error('User not found');

        const canvas = await this.create({
            owner: user._id,
            name,
            elements: [],
            shared_with: [] // uuid is auto-generated
        });

        return canvas;
    } catch (error) {
        return new Error('Error creating canvas');
    }
}

// Delete a canvas by its ID and owner's email
// (only owner can delete)
canvasSchema.statics.deleteCanvasByIdAndOwner = async function(canvasId, email) {
    try {
        const user = await mongoose.model('User').findOne({ email });
        if (!user) return new Error('User not found');

        const canvas = await this.findOneAndDelete({
            _id: canvasId,
            owner: user._id
        });

        return canvas;
    } catch (error) {
        return new Error('Error deleting canvas');
    }
};

// Load a canvas by its UUID ensuring only owner and shared users can access
canvasSchema.statics.loadCanvas = async function(uuid, email) {
    try {
        const canvas = await this.findOne({ uuid });
        if (!canvas) return null;

        const user = await mongoose.model('User').findOne({ email });
        if (!user) return null;

        // Only owner or shared users can access
        if (!canvas.owner.equals(user._id) && !canvas.shared_with.includes(user._id)) {
            return null;
        }

        return canvas;
    } catch (error) {
        return new Error('Error loading canvas');
    }
};

canvasSchema.statics.updateCanvas = async function (uuid, email, newElements, replace = false) {
  try {
    const user = await mongoose.model("User").findOne({ email });
    if (!user) throw new Error("User not found");

    const canvas = await this.findOne({
      uuid,
      $or: [{ owner: user._id }, { shared_with: user._id }],
    });

    if (!canvas) throw new Error("Canvas not found or not authorized");

    // Sanitize elements: remove non-serializable props (path, roughEle)
    const sanitizedElements = newElements.map(el => {
      const { path, roughEle, ...rest } = el;
      return rest;
    });

    if (replace) {
      canvas.elements = sanitizedElements; // full replace
    } else {
      canvas.elements = [...canvas.elements, ...sanitizedElements]; // append
    }

    await canvas.save();
    return canvas.toObject();
  } catch (error) {
    console.error("Error updating canvas:", error.message);
    throw error;
  }
};

// add email to shared_with array of canvas
canvasSchema.statics.shareCanvas = async function (uuid, ownerEmail, shareWithEmail) {
  try {
    const User = mongoose.model("User");

    const owner = await User.findOne({ email: ownerEmail });
    const shareWithUser = await User.findOne({ email: shareWithEmail });

    if (!owner) {
      throw new Error(`Owner not found: ${ownerEmail}`);
    }
    if (!shareWithUser) {
      throw new Error(`User to share with not found: ${shareWithEmail}`);
    }

    const canvas = await this.findOne({ uuid, owner: owner._id });
    if (!canvas) {
      throw new Error(`Canvas not found for uuid: ${uuid}, owner: ${ownerEmail}`);
    }

    // Add only if not already shared
    if (!canvas.shared_with.includes(shareWithUser._id)) {
      canvas.shared_with.push(shareWithUser._id);
      await canvas.save();
    }

    return canvas;
  } catch (error) {
    console.error("Error in shareCanvas model:", error);
    throw error; // don't return new Error, throw it
  }
};

const canvasModel = mongoose.model('Canvas', canvasSchema);
module.exports = canvasModel;
