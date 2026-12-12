import express from 'express';
import multer from 'multer';
import graphOrgMiddleware from '../middleware/graphOrgMiddleware.js';
import { getRequestHandler, postRequestHandler, deleteRequestHandler, downloadwhatsappMedia, createwhatsappMediaHandle, requestDumpHnadler } from '../controllers/whatsappGraphController.js';
const graphGlobalConnectorRouter = express.Router();

graphGlobalConnectorRouter.use(graphOrgMiddleware);

const upload = multer({ storage: multer.memoryStorage() });

graphGlobalConnectorRouter.get("/:phoneNumberId/media", downloadwhatsappMedia);
graphGlobalConnectorRouter.post("/:phoneNumberId/media_handle", upload.fields([{ name: "sample", maxCount: 1 }]), createwhatsappMediaHandle);
// graphGlobalConnectorRouter.post("/:phoneNumberId/messages", postRequestHandler);
// graphGlobalConnectorRouter.post("/:phoneNumberId/marketing_messages", postRequestHandler);

graphGlobalConnectorRouter.get("/*", getRequestHandler);
graphGlobalConnectorRouter.post("/*", upload.any(), postRequestHandler);
graphGlobalConnectorRouter.delete("/*", deleteRequestHandler);

export default graphGlobalConnectorRouter;