class ChangePasswordCommand {
    constructor(userId, currentPassword, newPassword) {
        this.userId = userId;
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
    }
}

module.exports = ChangePasswordCommand;


