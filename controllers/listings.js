const Listing=require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index=async(req,res)=>{
    const allListings=await Listing.find({});
    res.render("listings/index.ejs", {allListings});
};

module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs");
};

module.exports.showListing=async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
  .populate({
    path:"reviews",
    populate:{
      path:"author",
    },
  })
  .populate("owner");
  if (!listing) {
    //  await newListing.save(); 1
      req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show", { listing });

}
module.exports.createListing=async (req, res, next) => {
  try {
    console.log("=== CREATE LISTING DEBUG ===");
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);
    
    const newListing = new Listing(req.body.listing);
    newListing.owner=req.user._id;

    if(req.file && req.file.path){
      console.log("File uploaded:", req.file.path);
      let url = req.file.path;
      let filename = req.file.filename || req.file.originalname;
      
      // If using disk storage, adjust the URL path
      if (!url.includes('cloudinary')) {
        url = '/uploads/' + filename;
      }
      
      newListing.image={url, filename};
    } else {
      console.log("No file uploaded, using default image");
      newListing.image = {
        url: "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGdvYXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60",
        filename: "listingimage"
      };
    }

    // Set default geometry
    newListing.geometry = {
      type: "Point",
      coordinates: [0, 0],
    };

    console.log("Attempting to save listing...");
    let savedListing=await newListing.save();
    console.log("Listing saved successfully:", savedListing._id);
    
    req.flash("success", "New Listing Created");
    return res.redirect("/listings");
  } catch(err) {
    console.error("=== ERROR CREATING LISTING ===");
    console.error("Error:", err.message);
    console.error("Stack:", err.stack);
    next(err);
  }
};

  module.exports.renderEditForm=async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
       req.flash("error", "Listing you requested for does not exist!!");
      return res.redirect("/listings");
    }

    let originalImageUrl = listing.image && listing.image.url ? listing.image.url : "";
    if (originalImageUrl) {
      originalImageUrl = originalImageUrl.replace("/upload","/upload/w_250");
    }
    res.render("listings/edit.ejs", { listing,  originalImageUrl });
  };

  module.exports.updateListing=async (req, res) => {
    let { id } = req.params;
    // Handle image URL properly
    if (req.body.listing.image && req.body.listing.image.url) {
      req.body.listing.image = {
        url: req.body.listing.image.url,
        filename: 'listingimage'
      };
    } else if (req.body.listing.image === "") {
      // If image URL is empty string, set to null to use default
      req.body.listing.image = null;
    }
    let listing=await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file !== "undefined"){
    let url=req.file.path;
      let filename=req.file.filename;
      listing.image={url,filename};
      await listing.save();
    }
       req.flash("success", "Listing Updated!");
    return res.redirect(`/listings/${id}`);
  };

  module.exports.destroyListing=async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "New Listing Deleted!");
  res.redirect("/listings");
};




// const Listing = require("../models/listing");
// const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

// const mapToken = process.env.MAP_TOKEN;
// const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// // INDEX
// module.exports.index = async (req, res) => {
//   const allListings = await Listing.find({});
//   res.render("listings/index", { allListings });
// };

// // NEW FORM
// module.exports.renderNewForm = (req, res) => {
//   res.render("listings/new");
// };

// // SHOW
// module.exports.showListing = async (req, res) => {
//   const { id } = req.params;

//   const listing = await Listing.findById(id)
//     .populate("owner")
//     .populate({
//       path: "reviews",
//       populate: { path: "author" },
//     });

//   if (!listing) {
//     req.flash("error", "Listing does not exist!");
//     return res.redirect("/listings");
//   }

//   res.render("listings/show", { listing });
// };

// // CREATE
// module.exports.createListing = async (req, res) => {
//   const geoData = await geocodingClient
//     .forwardGeocode({
//       query: req.body.listing.location,
//       limit: 1,
//     })
//     .send();

//   const newListing = new Listing(req.body.listing);

//   newListing.owner = req.user._id;
//   newListing.image = {
//     url: req.file.path,
//     filename: req.file.filename,
//   };

//   if (geoData.body.features.length > 0) {
//     newListing.geometry = geoData.body.features[0].geometry;
//   }

//   await newListing.save();
//   req.flash("success", "New listing created!");
//   res.redirect("/listings");
// };

// // EDIT FORM
// module.exports.renderEditForm = async (req, res) => {
//   const { id } = req.params;
//   const listing = await Listing.findById(id);

//   if (!listing) {
//     req.flash("error", "Listing does not exist!");
//     return res.redirect("/listings");
//   }

//   const originalImageUrl = listing.image.url.replace(
//     "/upload",
//     "/upload/w_250"
//   );

//   res.render("listings/edit", { listing, originalImageUrl });
// };

// // UPDATE
// module.exports.updateListing = async (req, res) => {
//   const { id } = req.params;

//   const listing = await Listing.findByIdAndUpdate(id, {
//     ...req.body.listing,
//   });

//   if (req.file) {
//     listing.image = {
//       url: req.file.path,
//       filename: req.file.filename,
//     };
//     await listing.save();
//   }

//   req.flash("success", "Listing updated!");
//   res.redirect(`/listings/${id}`);
// };

// // DELETE
// module.exports.destroyListing = async (req, res) => {
//   const { id } = req.params;
//   await Listing.findByIdAndDelete(id);
//   req.flash("success", "Listing deleted!");
//   res.redirect("/listings");
// };