class ToggleUserStatusCommand {
    constructor(userId) {
        this.userId = userId;
    }

    getUserId() {
        return this.userId;
    }
}

module.exports = ToggleUserStatusCommand;



