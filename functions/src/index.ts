import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { onCall } from "firebase-functions/v2/https";
import { checkUsernameLogic, claimUsernameLogic, getMyAccountLogic } from "./logic";

initializeApp();
setGlobalOptions({ region: "us-central1", maxInstances: 10 });

const db = getFirestore();

export const checkUsername = onCall((request) => checkUsernameLogic(db, request.data));
export const claimUsername = onCall((request) => claimUsernameLogic(db, request.auth, request.data));
export const getMyAccount = onCall((request) => getMyAccountLogic(db, request.auth));