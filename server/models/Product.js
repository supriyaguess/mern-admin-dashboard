import mongoose  from "mongoose";

const ProductSchema = new mongoose.Schema(
    {
        name: String,
        price: Number,
        description: String,
        category: String,
        rating: Number,
        supply: Number,
        imageUrl: String,
        imageCredit: String,
        imageSource: String,
        // vector used by the assistant's product search; not returned by normal queries
        embedding: { type: [Number], select: false },
    }  ,
    { timestamps: true } 
);

const Product = mongoose.model("Product", ProductSchema);
export default Product;