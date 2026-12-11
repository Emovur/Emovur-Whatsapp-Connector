import asyncHandler from './../utills/asyncHandler.js';
import FormData from 'form-data';
import { graphDeleteRequestHandler, graphGetRequestHandler, graphPostRequestHandler } from '../helpers/graphRequestHandler.js';
import { getHeaderConfig, getOrgWhatsappSettings } from '../helpers/whatsappSettingHelper.js';
import { multerUploadedFiles } from '../helpers/multerFileHelper.js';
import { uploadMediaFileToMeta } from '../helpers/whatsappMediaHelper.js';

const getRequestHandler = asyncHandler(async (req, res, next) => {
    const urlsegment = req.params[0];
    const queryParams = req.query;
    const orgId = req.headers['x-org-id'];
    const whatsappSettings = await getOrgWhatsappSettings(orgId);
    const { submitUrl, headers: sendHeaders } = await getHeaderConfig(whatsappSettings);
    const requestHeaders = {
        ...req.headers,
        ...sendHeaders
    };
    const response = await graphGetRequestHandler({
        submitUrl: submitUrl,
        url: urlsegment,
        headers: requestHeaders,
        params: queryParams
    });
    return res.header(response.headers).status(response.status).json(response.data);
});

const postRequestHandler = asyncHandler(async (req, res, next) => {
    const urlsegment = req.params[0];
    const isMessage = urlsegment.includes('messages');
    const queryParams = req.query;
    const { body: bodyData, headers: fileHeaders } = await fileRequestHandler(req.body, req.files);
    const orgId = req.headers['x-org-id'];
    const whatsappSettings = await getOrgWhatsappSettings(orgId);
    const { submitUrl, headers: sendHeaders } = await getHeaderConfig(whatsappSettings, isMessage);
    const requestHeaders = {
        ...req.headers,
        ...sendHeaders,
        ...fileHeaders
    };

    const response = await graphPostRequestHandler({
        submitUrl: submitUrl,
        url: urlsegment,
        headers: requestHeaders,
        params: queryParams,
        data: bodyData
    });
    return res.header(response.headers).status(response.status).json(response.data);
});

const deleteRequestHandler = asyncHandler(async (req, res, next) => {
    const urlsegment = req.params[0];
    const queryParams = req.query;
    const bodyData = req.body;
    const orgId = req.headers['x-org-id'];
    const whatsappSettings = await getOrgWhatsappSettings(orgId);
    const { submitUrl, headers: sendHeaders } = await getHeaderConfig(whatsappSettings);
    const requestHeaders = {
        ...req.headers,
        ...sendHeaders
    };
    const response = await graphDeleteRequestHandler({
        submitUrl: submitUrl,
        url: urlsegment,
        headers: requestHeaders,
        params: queryParams,
        data: bodyData,
    });
    return res.header(response.headers).status(response.status).json(response.data);
});

const fileRequestHandler = async (requestBody, requestFiles) => {
    if (requestFiles && requestFiles.length > 0) {
        const form = new FormData();
        requestFiles.forEach(file => {
            form.append(file.fieldname, file.buffer, {
                filename: file.originalname,
                contentType: file.mimetype
            });
        });
        if (requestBody) {
            Object.keys(requestBody).forEach(key => {
                // If req.body contains objects, stringify them so FormData handles them cleanly
                const value = typeof requestBody[key] === 'object'
                    ? JSON.stringify(requestBody[key])
                    : requestBody[key];
                form.append(key, value);
            });
        }
        return {
            body: form,
            headers: form.getHeaders()
        };

    }

    return {
        body: requestBody,
        headers: {}
    }
}

const downloadwhatsappMedia = asyncHandler(async (req, res, next) => {
    const orgId = req.headers['x-org-id'];
    const mediaUrl = req.query.url;
    const whatsappSettings = await getOrgWhatsappSettings(orgId);
    const { submitUrl, headers: sendHeaders } = await getHeaderConfig(whatsappSettings);
    const requestHeaders = {
        ...req.headers,
        ...sendHeaders
    };
    const response = await graphGetRequestHandler({
        submitUrl: '',
        url: mediaUrl,
        headers: requestHeaders,
        responseType: 'arraybuffer'
    });

    return res.header(response.headers).status(response.status).send(response.data);
});

const createwhatsappMediaHandle = asyncHandler(async (req, res, next) => {
    const orgId = req.headers['x-org-id'];
    const mediaFiles = multerUploadedFiles(req.files);
    const uploadedMedia = await uploadMediaFileToMeta(orgId, mediaFiles);
    if (uploadedMedia.status !== 200) {
        return res.status(uploadedMedia.status).json({ message: uploadedMedia.message });
    }
    return res.status(uploadedMedia.status).json({ ...uploadedMedia.data });
});

const requestDumpHnadler = asyncHandler(async (req, res, next) => {
    return res.status(200).json({
        headers: req.headers,
        body: req.body,
        files: req.files
    });
});

export { getRequestHandler, postRequestHandler, deleteRequestHandler, downloadwhatsappMedia, createwhatsappMediaHandle, requestDumpHnadler };