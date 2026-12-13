ALTER TABLE "Listing" ADD COLUMN "requestKey" TEXT, ADD COLUMN "requestHash" TEXT;
CREATE UNIQUE INDEX "Listing_sellerId_requestKey_key" ON "Listing" ("sellerId","requestKey");
