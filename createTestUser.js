const mongoose = require('mongoose');
const User = require('./schemas/users');
const Role = require('./schemas/roles');

async function createTestUser() {
    try {
        await mongoose.connect('mongodb://localhost:27017/NNPTUD-S3');
        
        let role = await Role.findOne({ name: 'user' });
        if (!role) {
            role = new Role({ name: 'user', description: 'User Role' });
            await role.save();
        }

        const existingUser = await User.findOne({ username: 'admin' });
        if (existingUser) await User.deleteOne({ username: 'admin' });

        const newUser = new User({
            username: 'admin',
            password: '123', // Mật khẩu sẽ tự động được hash bởi schema
            email: 'admin@test.com',
            role: role._id,
            status: true
        });

        await newUser.save();
        console.log("-----------------------------------------");
        console.log("TAO USER THANH CONG!");
        console.log("Username: admin");
        console.log("Password: 123");
        console.log("-----------------------------------------");
    } catch (error) {
        console.error("Loi:", error);
    } finally {
        mongoose.connection.close();
    }
}

createTestUser();
