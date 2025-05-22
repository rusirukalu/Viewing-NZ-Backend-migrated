import { Request, Response } from "express";
import {
  createListing,
  createViewingRequest,
  dislikeListing,
  getFeatures,
  getFilteredListings,
  getListingById,
  getListingsByUserId,
  getNearbyListings,
  getSavedListingsByUserId,
  getViewingRequests,
  reportListing,
  saveListing,
} from "./listing.repository";
import { uploadFileToS3 } from "../../../utils/upload-to-s3";
import { ListingType, RequestStatus } from "@prisma/client";
import { get } from "http";

export const getFilteredListingsController = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      purpose,
      createdAtFrom,
      createdAtTo,
      openTimeFrom,
      openTimeTo,
      propertyTypeId,
      propertyCategoryId,
      minPrice,
      maxPrice,
      minBedrooms,
      maxBedrooms,
      minBathrooms,
      maxBathrooms,
      outdoorFeatures,
      indoorFeatures,
      additionalFeatures,
      climateControlFeatures,
      keyword,
      page = "1",
      pageSize = "10",
    } = req.query;

    const filters = {
      purpose: purpose as "BUY" | "RENT" | "FLATMATE",
      createdAt: {
        from: createdAtFrom ? new Date(createdAtFrom as string) : undefined,
        to: createdAtTo ? new Date(createdAtTo as string) : undefined,
      },
      openTime: {
        from: openTimeFrom ? new Date(openTimeFrom as string) : undefined,
        to: openTimeTo ? new Date(openTimeTo as string) : undefined,
      },
      propertyTypeId: propertyTypeId
        ? parseInt(propertyTypeId as string)
        : undefined,
      propertyCategoryId: propertyCategoryId
        ? parseInt(propertyCategoryId as string)
        : undefined,
      price: {
        min: minPrice ? parseFloat(minPrice as string) : undefined,
        max: maxPrice ? parseFloat(maxPrice as string) : undefined,
      },
      bedrooms: {
        min: minBedrooms ? parseInt(minBedrooms as string) : undefined,
        max: maxBedrooms ? parseInt(maxBedrooms as string) : undefined,
      },
      bathrooms: {
        min: minBathrooms ? parseInt(minBathrooms as string) : undefined,
        max: maxBathrooms ? parseInt(maxBathrooms as string) : undefined,
      },
      features: {
        outdoor: outdoorFeatures
          ? (outdoorFeatures as string).split(",")
          : undefined,
        indoor: indoorFeatures
          ? (indoorFeatures as string).split(",")
          : undefined,
        additional: additionalFeatures
          ? (additionalFeatures as string).split(",")
          : undefined,
        climateControl: climateControlFeatures
          ? (climateControlFeatures as string).split(",")
          : undefined,
      },
      keyword: keyword as string,
      page: parseInt(page as string),
      pageSize: parseInt(pageSize as string),
    };

    const { listings, totalCount, totalPages } = await getFilteredListings(
      filters
    );

    res.json({
      listings,
      pagination: {
        totalCount,
        totalPages,
        currentPage: filters.page,
        pageSize: filters.pageSize,
      },
    });
  } catch (err) {
    console.error("Error in getFilteredListingsController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const getFeaturesController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const features = await getFeatures();
    res.json(features);
  } catch (err) {
    console.error("Error in getFeaturesController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const getListingByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const listingId = parseInt(id);
    if (isNaN(listingId)) {
      res.status(400).json({ error: "Invalid listing ID" });
      return;
    }

    const listing = await getListingById(listingId);
    if (!listing) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }

    res.json(listing);
  } catch (err) {
    console.error("Error in getListingByIdController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const getListingsByUserIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId, type } = req.query;
    if (!userId) {
      res.status(400).json({ error: "Missing userId" });
      return;
    }

    const userIdNumber = parseInt(userId as string);

    const listings = await getListingsByUserId(
      userIdNumber,
      type as ListingType
    );
    res.json(listings);
  } catch (err) {
    console.error("Error in getListingsByUserIdController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const getSavedListingsByUserIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({ error: "Missing userId" });
      return;
    }

    const savedListings = await getSavedListingsByUserId(parseInt(userId));
    res.json(savedListings);
  } catch (err) {
    console.error("Error in getSavedListingsByUserIdController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const getNearbyListingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const listingId = parseInt(req.params.listingId);
    const page = parseInt(req.query.page as string) || 1;
    const perPage = parseInt(req.query.perPage as string) || 3;

    if (isNaN(listingId)) {
      res.status(400).json({ error: "Invalid listing ID." });
      return;
    }

    const listings = await getNearbyListings(listingId, page, perPage);

    res.status(200).json({
      success: true,
      page,
      perPage,
      listings,
    });
  } catch (error) {
    console.error("Error in getNearbyListingsController, ", error);
    res.status(500).json("unexpected-error-occurred");
  }
};

export const saveListingController = async (req: Request, res: Response) => {
  try {
    const { userId, listingId } = req.body;

    if (!userId || !listingId) {
      res.status(400).json({ error: "Missing userId or listingId" });
      return;
    }

    const savedListing = await saveListing(userId, listingId);
    res.status(201).json(savedListing);
  } catch (err: any) {
    console.error("Error in saveListingController:", err);

    if (err.message?.includes("does not exist")) {
      res.status(404).json({ error: err.message });
      return;
    }

    res.status(500).json({ error: "Unexpected-error-occurred" });
  }
};

export const dislikeListingController = async (req: Request, res: Response) => {
  try {
    const { userId, listingId } = req.body;

    if (!userId || !listingId) {
      res.status(400).json({ error: "Missing userId or listingId" });
      return;
    }

    const dislikedListing = await dislikeListing(userId, listingId);
    res.status(201).json(dislikedListing);
  } catch (err: any) {
    console.error("Error in dislikeListingController:", err);

    if (err.message?.includes("does not exist")) {
      res.status(404).json({ error: err.message });
      return;
    }

    res.status(500).json({ error: "Unexpected-error-occurred" });
  }
};

export const reportListingController = async (req: Request, res: Response) => {
  try {
    const { userId, listingId, reason } = req.body;

    if (!userId || !listingId) {
      res.status(400).json({ error: "Missing userId or listingId" });
      return;
    }

    const reportedListing = await reportListing(userId, listingId, reason);
    res.status(201).json(reportedListing);
  } catch (err: any) {
    console.error("Error in reportListingController:", err);

    if (err.message?.includes("does not exist")) {
      res.status(404).json({ error: err.message });
      return;
    }

    res.status(500).json({ error: "Unexpected-error-occurred" });
  }
};

export const createViewingRequestController = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      email,
      phone,
      dateTime,
      message,
      userId,
      listingId,
      listerId,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !dateTime ||
      !message ||
      !userId ||
      !listingId ||
      !listerId
    ) {
      res.status(400).json({ error: "missing-required-fields" });
      return;
    }

    const newViewingRequest = await createViewingRequest({
      name,
      email,
      phone,
      dateTime,
      message,
      userId,
      listingId,
      listerId,
    });

    res.status(201).json({
      message: "Request Created Successfully",
      viewingRequest: newViewingRequest,
    });
  } catch (error) {
    console.error("Error in handleCreateViewingRequest:", error);
    res.status(500).json({ error: "unexpected-error-occured" });
  }
};

export const createListingController = async (req: Request, res: Response) => {
  try {
    const files = req.files as {
      images?: Express.Multer.File[];
      videos?: Express.Multer.File[];
    };

    if (!files || !files.images || !files.videos) {
      res.status(400).json({ error: "Images and videos are required." });
      return;
    }

    const imageUrls = await Promise.all(files.images.map(uploadFileToS3));
    const videoUrls = await Promise.all(files.videos.map(uploadFileToS3));

    const {
      price,
      address,
      locationName,
      latitude,
      longitude,
      details,
      bedroomCount,
      bathroomCount,
      garageCount,
      floorArea,
      landArea,
      listerId,
      type,
      propertyCategoryId,
      propertyTypeId,
      listingFeatures,
      openTimes,
    } = req.body;

    const parsedFeatures = JSON.parse(listingFeatures);
    const parsedTimes = JSON.parse(openTimes);

    const newListing = await createListing({
      images: imageUrls,
      videos: videoUrls,
      price: Number(price),
      address,
      locationName,
      latitude: Number(latitude),
      longitude: Number(longitude),
      details,
      bedroomCount: Number(bedroomCount),
      bathroomCount: Number(bathroomCount),
      garageCount: Number(garageCount),
      floorArea,
      landArea,
      listerId: Number(listerId),
      type,
      propertyCategoryId: Number(propertyCategoryId),
      propertyTypeId: Number(propertyTypeId),
      listingFeatures: parsedFeatures,
      openTimes: parsedTimes,
    });

    res.status(201).json({
      message: "Listing Created Successfully",
      listing: newListing,
    });
  } catch (err) {
    console.error("Error in createListingController: ", err);
    res.status(500).json({ error: "unexpected-error-occurred" });
  }
};

export const getViewingRequestsController = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId, status, type } = req.query;
    if (!userId || !status) {
      res.status(400).json({ error: "Missing userId or status" });
      return;
    }

    const viewingRequests = await getViewingRequests(
      Number(userId),
      status as RequestStatus,
      type as ListingType
    );
    res.status(200).json(viewingRequests);
  } catch (err) {
    console.error("Error in getViewingRequestsController: ", err);
    res.status(500).json({ error: "unexpected-error-occurred" });
  }
};
