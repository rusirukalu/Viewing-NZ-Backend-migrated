import express from "express";
import {
  createListingController,
  createViewingRequestController,
  dislikeListingController,
  getFeaturesController,
  getFilteredListingsController,
  getListingByIdController,
  getListingsByUserIdController,
  getNearbyListingsController,
  getSavedListingsByUserIdController,
  getViewingRequestsController,
  reportListingController,
  saveListingController,
} from "./listing.controller";
import { authenticate } from "../../../middleware/authMiddleware";
import { upload } from "../../../middleware/upload";

const listingRouter = express.Router();

listingRouter.get(
  "/get-filtered-listings",
  authenticate,
  getFilteredListingsController
);
listingRouter.get("/get-features", authenticate, getFeaturesController);

listingRouter.get("/get-listing/:id", authenticate, getListingByIdController);
listingRouter.get("/get-listings", authenticate, getListingsByUserIdController);
listingRouter.get(
  "/get-saved-listings/:userId",
  authenticate,
  getSavedListingsByUserIdController
);

listingRouter.get(
  "/get-nearby-listings/:listingId",
  authenticate,
  getNearbyListingsController
);

listingRouter.post("/save-listing", authenticate, saveListingController);
listingRouter.post("/dislike-listing", authenticate, dislikeListingController);
listingRouter.post("/report-listing", authenticate, reportListingController);

listingRouter.post(
  "/create-viewing-request",
  authenticate,
  createViewingRequestController
);

listingRouter.get(
  "/get-viewing-requests",
  authenticate,
  getViewingRequestsController
);

listingRouter.post(
  "/create-listing",
  authenticate,
  upload.fields([
    { name: "images", maxCount: 10 },
    { name: "videos", maxCount: 3 },
  ]),
  createListingController
);

export default listingRouter;
