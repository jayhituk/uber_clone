import captainModel from "../models/captain.model.js";

const createCaptain = async ({ email, password, fullName, vehicle }) => {
    if (!email || !password || !fullName?.firstname || !vehicle?.color ||
        !vehicle?.plateNumber || !vehicle?.capacity || !vehicle?.vehicleType) {
        throw new Error('All fields are required');
    }

    const captain = await captainModel.create({
        fullName: {
            firstname: fullName.firstname,
            lastname: fullName.lastname
        },
        email,
        password,
        vehicle: {
            color: vehicle.color,
            plateNumber: vehicle.plateNumber,
            capacity: vehicle.capacity,
            vehicleType: vehicle.vehicleType
        }
    });
    return captain;
};

export default { createCaptain };

