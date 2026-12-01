import axios from "axios";
import { normalizeError } from "./error-interceptor";

const apiClient = axios.create();

normalizeError(apiClient);

export default apiClient;
