export class ServiceResponse<T> {
    error: boolean;
    message: string;
    data?: T | null;

    constructor(error: boolean, message: string, data?: T) {
        this.error = error;
        this.message = message;
        this.data = data;
    }

    static success<T>(data?: T, message = "Success"): ServiceResponse<T> {
        return new ServiceResponse<T>(false, message, data);
    }

    static fail<T>(message = "Something went wrong", data?: T): ServiceResponse<T> {
        return new ServiceResponse<T>(true, message, data);
    }
}
