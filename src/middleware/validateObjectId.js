import mongoose from "mongoose"
import { errorResponse } from "../utils/index.js"
import { HTTP_MESSAGES } from "../constants/index.js"

// Se usa con router.param("id", validateObjectId)
const validateObjectId = (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json(errorResponse(HTTP_MESSAGES.invalidId))
  }
  next()
}

export { validateObjectId }
