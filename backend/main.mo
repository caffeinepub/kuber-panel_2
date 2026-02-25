import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import UserApproval "user-approval/approval";
import AccessControl "authorization/access-control";

actor {
  // Admin Login Constants
  let ADMIN_EMAIL = "teamofindia97@gmail.com";
  let ADMIN_PASSWORD = "Admin@123";

  // State initialization for authorization and approval
  let accessControlState = AccessControl.initState();
  let approvalState = UserApproval.initState(accessControlState);

  include MixinAuthorization(accessControlState);

  // Type Declarations
  public type UserId = Text;
  public type BankAccountId = Nat;
  public type TransactionType = { #credit; #debit };
  public type WithdrawalMethod = { #usdt : Text; #upi : Text; #bankAccount : Text };

  public type UserProfile = {
    email : Text;
    displayName : Text;
  };

  public type UserView = {
    id : UserId;
    email : Text;
    commissionBalance : Nat;
    activationCode : ?Text;
    withdrawals : [Withdrawal];
  };

  public type User = {
    id : UserId;
    email : Text;
    password : Text;
    commissionBalance : Nat;
    activationCode : ?Text;
    withdrawals : List.List<Withdrawal>;
  };

  public type BankAccount = {
    id : BankAccountId;
    userId : UserId;
    bankName : Text;
    accountNumber : Text;
    ifscCode : Text;
    internetBankingId : Text;
    fundType : FundType;
    isVerified : Bool;
  };

  public type FundActivityLog = {
    userId : UserId;
    fundType : FundType;
    amount : Nat;
    transactionType : TransactionType;
    timestamp : Time.Time;
  };

  public type Withdrawal = {
    userId : UserId;
    amount : Nat;
    method : WithdrawalMethod;
    status : { #pending; #approved; #rejected };
    timestamp : Time.Time;
  };

  public type FundType = {
    #gaming;
    #stock;
    #political;
    #mixed;
  };

  module FundType {
    public func compare(fund1 : FundType, fund2 : FundType) : Order.Order {
      switch (fund1, fund2) {
        case (#gaming, #gaming) { #equal };
        case (#gaming, _) { #less };
        case (#stock, #gaming) { #greater };
        case (#stock, #stock) { #equal };
        case (#stock, _) { #less };
        case (#political, #mixed) { #less };
        case (#political, #political) { #equal };
        case (_, _) { #greater };
      };
    };
  };

  // Data Persistence
  var userIdCounter = 0;
  var bankAccountIdCounter = 0;
  var telegramSupportLink : Text = "https://t.me/kuberpanelgroup";
  var whatsappSupportLink : Text = "";
  let users = Map.empty<UserId, User>();
  let bankAccounts = Map.empty<BankAccountId, BankAccount>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Maps caller Principal to their UserId for ownership checks
  let principalToUserId = Map.empty<Principal, UserId>();

  // --- Approval-related public functions ---

  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(approvalState);
  };

  // --- Core functionality starts here ---

  // Registration - callable by anyone (guests signing up)
  public shared ({ caller }) func registerUser(email : Text, password : Text) : async () {
    if (password.size() < 8) {
      Runtime.trap("Password must be at least 8 characters long");
    };

    // Basic email format validation
    if (not email.contains(#char '@')) {
      Runtime.trap("Invalid email format");
    };

    // Check if email is already taken
    for ((_, user) in users.entries()) {
      if (user.email == email) {
        Runtime.trap("Email already exists");
      };
    };

    userIdCounter += 1;
    let newUserId = userIdCounter.toText();
    let newUser : User = {
      id = newUserId;
      email;
      password;
      commissionBalance = 0;
      activationCode = null;
      withdrawals = List.empty<Withdrawal>();
    };
    users.add(newUser.id, newUser);

    // Associate caller principal with this userId
    if (not caller.isAnonymous()) {
      principalToUserId.add(caller, newUserId);
    };
  };

  // Login - callable by anyone (guests logging in)
  public shared ({ caller }) func loginUser(email : Text, password : Text) : async Text {
    if (email == ADMIN_EMAIL and password == ADMIN_PASSWORD) {
      return "admin";
    };

    for ((_, user) in users.entries()) {
      if (user.email == email and user.password == password) {
        // Associate caller principal with this userId on login
        if (not caller.isAnonymous()) {
          principalToUserId.add(caller, user.id);
        };
        return user.id;
      };
    };

    Runtime.trap("Invalid credentials");
  };

  // Support links - readable by anyone
  public query ({ caller }) func getSupportLinks() : async (Text, Text) {
    (telegramSupportLink, whatsappSupportLink);
  };

  // Update support links - admin only
  public shared ({ caller }) func updateSupportLinks(telegramLink : Text, whatsappLink : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update support links");
    };
    telegramSupportLink := telegramLink;
    whatsappSupportLink := whatsappLink;
  };

  // Add bank account - authenticated users only, and only for their own account
  public shared ({ caller }) func addBankAccount(
    userId : UserId,
    bankName : Text,
    accountNumber : Text,
    ifscCode : Text,
    internetBankingId : Text,
    fundType : FundType
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add bank accounts");
    };

    // Ownership check: users can only add bank accounts for themselves
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only add bank accounts for your own account");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };

    let existingAccount = bankAccounts.values().toArray().find(
      func(acc : BankAccount) : Bool { acc.userId == userId and acc.fundType == fundType }
    );

    switch (existingAccount) {
      case (null) {
        bankAccountIdCounter += 1;
        let newAccount : BankAccount = {
          id = bankAccountIdCounter;
          userId;
          bankName;
          accountNumber;
          ifscCode;
          internetBankingId;
          fundType;
          isVerified = false;
        };
        bankAccounts.add(newAccount.id, newAccount);
      };
      case (_) {};
    };
  };

  // Fund activity simulator - admin only
  public shared ({ caller }) func triggerFundActivitySimulator(
    userId : UserId,
    fundType : FundType,
    amount : Nat,
    transactionType : TransactionType
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can trigger fund activity simulation");
    };
    // Placeholder for fund activity simulation logic
  };

  // Commission simulator - admin only
  public shared ({ caller }) func simulateCommission(userId : UserId, amount : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can simulate commission credits");
    };
    switch (users.get(userId)) {
      case (?user) {
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance + amount;
          activationCode = user.activationCode;
          withdrawals = user.withdrawals;
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Admin withdrawal simulator - admin only
  public shared ({ caller }) func simulateWithdrawal(
    userId : UserId,
    amount : Nat,
    method : WithdrawalMethod
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can simulate withdrawals");
    };
    switch (users.get(userId)) {
      case (?user) {
        let withdrawal : Withdrawal = {
          userId;
          amount;
          method;
          status = #pending;
          timestamp = Time.now();
        };
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance;
          activationCode = user.activationCode;
          withdrawals = List.singleton(withdrawal);
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Handle withdrawal - authenticated users only, for their own account
  public shared ({ caller }) func handleWithdrawal(
    userId : UserId,
    amount : Nat,
    method : WithdrawalMethod
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can submit withdrawal requests");
    };

    // Ownership check: users can only submit withdrawals for themselves
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only submit withdrawals for your own account");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };

    switch (users.get(userId)) {
      case (?user) {
        let withdrawal : Withdrawal = {
          userId;
          amount;
          method;
          status = #pending;
          timestamp = Time.now();
        };
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance;
          activationCode = user.activationCode;
          withdrawals = List.singleton(withdrawal);
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Activate user account - admin only (admin assigns activation codes and activates accounts)
  public shared ({ caller }) func activateUser(userId : UserId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can activate user accounts");
    };
    if (users.get(userId).isNull()) { Runtime.trap("User not found") };
  };

  // Deactivate user account - admin only
  public shared ({ caller }) func deactivateUser(userId : UserId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can deactivate user accounts");
    };
    if (users.get(userId).isNull()) { Runtime.trap("User not found") };
  };

  // Assign activation code to user - admin only
  public shared ({ caller }) func assignActivationCode(userId : UserId, code : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign activation codes");
    };
    switch (users.get(userId)) {
      case (?user) {
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance;
          activationCode = ?code;
          withdrawals = user.withdrawals;
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // User activates their own account using an activation code
  public shared ({ caller }) func activateWithCode(userId : UserId, code : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can activate accounts");
    };

    // Ownership check
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId) {
          Runtime.trap("Unauthorized: You can only activate your own account");
        };
      };
      case (null) {
        Runtime.trap("Unauthorized: Caller is not associated with any user account");
      };
    };

    switch (users.get(userId)) {
      case (?user) {
        switch (user.activationCode) {
          case (?storedCode) {
            if (storedCode != code) {
              Runtime.trap("Invalid activation code");
            };
            let updatedUser : User = {
              id = user.id;
              email = user.email;
              password = user.password;
              commissionBalance = user.commissionBalance;
              activationCode = user.activationCode;
              withdrawals = user.withdrawals;
            };
            users.add(userId, updatedUser);
          };
          case (null) { Runtime.trap("No activation code assigned to this account") };
        };
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Helper function to create a view of the user without mutable fields
  func createUserView(user : User) : UserView {
    {
      id = user.id;
      email = user.email;
      commissionBalance = user.commissionBalance;
      activationCode = user.activationCode;
      withdrawals = user.withdrawals.toArray();
    };
  };

  // Get all users - admin only
  public shared ({ caller }) func getAllUsers() : async [UserView] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all users");
    };
    users.values().toArray().map<User, UserView>(createUserView);
  };

  // Get user by ID - admin or the user themselves
  public shared ({ caller }) func getUserById(userId : UserId) : async ?UserView {
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own user data");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };
    switch (users.get(userId)) {
      case (?user) { ?createUserView(user) };
      case (null) { null };
    };
  };

  // Get all bank accounts - admin only
  public shared ({ caller }) func getAllBankAccounts() : async [BankAccount] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all bank accounts");
    };
    bankAccounts.values().toArray();
  };

  // Get pending bank accounts - admin only
  public shared ({ caller }) func getPendingBankAccounts() : async [BankAccount] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list pending bank accounts");
    };
    bankAccounts.values().toArray().filter(func(acc : BankAccount) : Bool { not acc.isVerified });
  };

  // Verify bank account - admin only
  public shared ({ caller }) func verifyBankAccount(accountId : BankAccountId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can verify bank accounts");
    };
    switch (bankAccounts.get(accountId)) {
      case (?account) {
        let updatedAccount : BankAccount = {
          id = account.id;
          userId = account.userId;
          bankName = account.bankName;
          accountNumber = account.accountNumber;
          ifscCode = account.ifscCode;
          internetBankingId = account.internetBankingId;
          fundType = account.fundType;
          isVerified = true;
        };
        bankAccounts.add(accountId, updatedAccount);
      };
      case (null) { Runtime.trap("Bank account not found") };
    };
  };

  // Reject bank account - admin only
  public shared ({ caller }) func rejectBankAccount(accountId : BankAccountId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reject bank accounts");
    };
    if (not bankAccounts.containsKey(accountId)) {
      Runtime.trap("Bank account not found");
    };
    bankAccounts.remove(accountId);
  };

  // Get bank accounts for a specific user - user themselves or admin
  public shared ({ caller }) func getBankAccountsForUser(userId : UserId) : async [BankAccount] {
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own bank accounts");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };
    bankAccounts.values().toArray().filter(func(acc : BankAccount) : Bool { acc.userId == userId });
  };

  // Get withdrawal history for a user - user themselves or admin
  public shared ({ caller }) func getWithdrawalHistory(userId : UserId) : async [Withdrawal] {
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own withdrawal history");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };
    switch (users.get(userId)) {
      case (?user) { user.withdrawals.toArray() };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Approve withdrawal - admin only
  public shared ({ caller }) func approveWithdrawal(userId : UserId, withdrawalIndex : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can approve withdrawals");
    };
    switch (users.get(userId)) {
      case (?user) {
        let withdrawalArray = user.withdrawals.toArray();
        if (withdrawalIndex >= withdrawalArray.size()) {
          Runtime.trap("Withdrawal index out of bounds");
        };
        let updatedWithdrawals = Array.tabulate(
          withdrawalArray.size(),
          func(i) {
            let w = withdrawalArray[i];
            if (i == withdrawalIndex) {
              { userId = w.userId; amount = w.amount; method = w.method; status = #approved; timestamp = w.timestamp };
            } else { w };
          },
        );
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance;
          activationCode = user.activationCode;
          withdrawals = List.fromArray(updatedWithdrawals);
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Reject withdrawal - admin only
  public shared ({ caller }) func rejectWithdrawal(userId : UserId, withdrawalIndex : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reject withdrawals");
    };
    switch (users.get(userId)) {
      case (?user) {
        let withdrawalArray = user.withdrawals.toArray();
        if (withdrawalIndex >= withdrawalArray.size()) {
          Runtime.trap("Withdrawal index out of bounds");
        };
        let updatedWithdrawals = Array.tabulate(
          withdrawalArray.size(),
          func(i) {
            let w = withdrawalArray[i];
            if (i == withdrawalIndex) {
              { userId = w.userId; amount = w.amount; method = w.method; status = #rejected; timestamp = w.timestamp };
            } else { w };
          },
        );
        let updatedUser : User = {
          id = user.id;
          email = user.email;
          password = user.password;
          commissionBalance = user.commissionBalance;
          activationCode = user.activationCode;
          withdrawals = List.fromArray(updatedWithdrawals);
        };
        users.add(userId, updatedUser);
      };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // Get commission balance - user themselves or admin
  public query ({ caller }) func getCommissionBalance(userId : UserId) : async Nat {
    switch (principalToUserId.get(caller)) {
      case (?callerUserId) {
        if (callerUserId != userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own commission balance");
        };
      };
      case (null) {
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Caller is not associated with any user account");
        };
      };
    };
    switch (users.get(userId)) {
      case (?user) { user.commissionBalance };
      case (null) { Runtime.trap("User not found") };
    };
  };

  // UserProfile functions required by the frontend

  // Get the caller's own profile - authenticated users only
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their profile");
    };
    userProfiles.get(caller);
  };

  // Save the caller's own profile - authenticated users only
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save their profile");
    };
    userProfiles.add(caller, profile);
  };

  // Get another user's profile - admin or the user themselves
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only view your own profile");
    };
    userProfiles.get(user);
  };
};
