const canvasModel = require("../models/canvasModel");

const getAllCanvases = async (req, res) => {
    const email = req.email; // set in authenticationMiddleware
    try {
        const canvases = await canvasModel.getCanvasesByUser(email);
        res.status(200).json({ canvases });
        } catch (error) {
        res.status(500).json({ message: "Error fetching canvases", error: error.message });
    }
};

// Create a canvas for a user with a given email
const createCanvas = async (req, res) => {
    const email = req.email; // set in authenticationMiddleware
    const { name, elements } = req.body;
    try {
        const canvas = await canvasModel.createCanvasForUser(email, name, elements);
        res.status(201).json({ canvas });
    } catch (error) {
        res.status(500).json({ message: "Error creating canvas", error: error.message });
    }
};

// Delete a canvas by its ID and owner's email
// (only owner can delete)
const deleteCanvas = async (req, res) => {
    const email = req.email; // set in authenticationMiddleware
    const canvasId = req.params.id; // get canvas ID from request parameters
    try {
        const canvas = await canvasModel.deleteCanvasByIdAndOwner(canvasId, email);
        if (canvas instanceof Error) {
            return res.status(404).json({ message: canvas.message });
        }
        res.status(200).json({ message: "Canvas deleted successfully", canvas });
    } catch (error) {
        res.status(500).json({ message: "Error deleting canvas", error: error.message });
    }
};

const loadCanvasByUUID = async (req, res) => {
    const { uuid } = req.params;
    const email = req.email;

    try {
        const canvas = await canvasModel.loadCanvas(uuid, email);
        if (!canvas) {
            return res.status(404).json({ message: "Canvas not found or not authorized" });
        }
        res.status(200).json({ canvas });
    } catch (error) {
        res.status(500).json({ message: "Error loading canvas", error: error.message });
    }
};

const updateCanvas = async (req, res) => {
  const email = req.email; // set in authenticationMiddleware
  const uuid = req.params.uuid; // canvas UUID from URL
  const { elements } = req.body;

  try {
    // Make sure the model method exists and matches the name
    const canvas = await canvasModel.updateCanvas(uuid, email, elements);

    if (!canvas) {
      return res.status(404).json({ message: "Canvas not found or not authorized" });
    }

    res.status(200).json({ message: "Canvas updated successfully", canvas });
  } catch (error) {
    console.error("Error in updateCanvas controller:", error.message);
    res.status(500).json({ message: "Error updating canvas", error: error.message });
  }
};

const shareCanvas = async (req, res) => {
  const email = req.email; // set in authenticationMiddleware
  const uuid = req.params.uuid;
  const { shareWithEmail } = req.body;

  try {
    const canvas = await canvasModel.shareCanvas(uuid, email, shareWithEmail);
    if (!canvas) {
      return res.status(404).json({ message: "Canvas not found or not authorized" });
    }
    res.status(200).json({ message: "Canvas shared successfully", canvas });
  } catch (error) {
    console.error("Error in shareCanvas controller:", error);
    res.status(500).json({ message: error.message });
  }
};


module.exports = {
    getAllCanvases,
    createCanvas,
    deleteCanvas,
    updateCanvas,
    loadCanvasByUUID,
    shareCanvas
};