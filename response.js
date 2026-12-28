const { HTTP_CODES } = require("../config/Enumfile");
const CustomError = require("./error");

class Response {

  static successResponse(data, code = 200) {
    return { data, code };
  }

  static errorResponse(error) {
    if (error instanceof CustomError) {
      return {
        code: error.code,
        error: { message: error.message, description: error.description }
      };
    }
    
    console.error(error);
    return {
      code: HTTP_CODES.INT_SERVER_ERROR,
      error: { message: "Sunucu hatası", description: "Beklenmeyen bir hata oluştu" }
    };
  }
}

module.exports = Response;