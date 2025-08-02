import express from "express";
import path from "path";
import fs from "fs";

import { test } from "../../controller/index.js";
import { login, forget } from "../../controller/admin/index.js";
import { loginTalent } from "../../controller/talent/index.js";
import { generateContractTemplate } from "../../controller/document/send/index.js";

import { download } from "../../helper/file/index.js";

import { serviceGenerateContractTemplate } from "../../service/document/send/index.js";

export const publicRouter = new express.Router();

publicRouter.get("/api/test", test); //check api is run

//API Authentication
publicRouter.post("/api/admin/login", login);
publicRouter.post("/api/admin/forget", forget);
publicRouter.post("/api/talent/login", loginTalent);

//API Generate Contract
publicRouter.post(
  "/api/admin/document/contract_template/generate",
  generateContractTemplate
);

//API download file
publicRouter.get("/download/:file_type/:doc_id", download);

// In your router file
publicRouter.get("/public/file/:folder/:filename", async (req, res) => {
  try {
    const { folder, filename } = req.params;
    const filepath = path.join(
      process.cwd(),
      "public",
      "file",
      folder,
      filename
    );

    // Basic security checks
    if (!filepath.startsWith(path.join(process.cwd(), "public", "file"))) {
      return res.status(403).send("Access denied");
    }

    if (!fs.existsSync(filepath)) {
      return res.status(404).send("File not found");
    }

    // const ext = path.extname(filename).toLowerCase();
    // const mimeTypes = {
    //   ".pdf": "application/pdf",
    //   ".png": "image/png",
    //   ".jpg": "image/jpeg",
    //   ".jpeg": "image/jpeg",
    // };

    // Send file
    res.sendFile(filepath);
  } catch (error) {
    console.error("Error serving file:", error);
    res.status(500).send("Error serving file");
  }
});

// In your router file
publicRouter.get(
  "/public/file_full_signed/:folder/:filename",
  async (req, res) => {
    try {
      const { folder, filename } = req.params;
      const filepath = path.join(
        process.cwd(),
        "public",
        "file_full_signed",
        folder,
        filename
      );

      // Basic security checks
      if (
        !filepath.startsWith(
          path.join(process.cwd(), "public", "file_full_signed")
        )
      ) {
        return res.status(403).send("Access denied");
      }

      if (!fs.existsSync(filepath)) {
        return res.status(404).send("File not found");
      }

      // const ext = path.extname(filename).toLowerCase();
      // const mimeTypes = {
      //   ".pdf": "application/pdf",
      //   ".png": "image/png",
      //   ".jpg": "image/jpeg",
      //   ".jpeg": "image/jpeg",
      // };

      // Send file
      res.sendFile(filepath);
    } catch (error) {
      console.error("Error serving file:", error);
      res.status(500).send("Error serving file");
    }
  }
);
