import Map "mo:core/Map";
import Time "mo:core/Time";
import List "mo:core/List";

module {
  type OldActivationCode = {
    code : Text;
    assignedUserId : ?Text;
    isUsed : Bool;
    createdAt : Time.Time;
  };

  type OldUser = {
    id : Text;
    email : Text;
    password : Text;
    commissionBalance : Nat;
    activationCode : ?Text;
    withdrawals : List.List<{
      userId : Text;
      amount : Nat;
      method : {
        #usdt : Text;
        #upi : Text;
        #bankAccount : Text;
      };
      status : {
        #pending;
        #approved;
        #rejected;
      };
      timestamp : Time.Time;
    }>;
    registrationTime : Time.Time;
    isActive : Bool;
  };

  type OldBankAccount = {
    id : Nat;
    userId : Text;
    bankName : Text;
    accountNumber : Text;
    ifscCode : Text;
    internetBankingId : Text;
    fundType : {
      #gaming;
      #stock;
      #political;
      #mixed;
    };
    isVerified : Bool;
  };

  type OldActor = {
    activationCodes : Map.Map<Text, OldActivationCode>;
    users : Map.Map<Text, OldUser>;
    bankAccounts : Map.Map<Nat, OldBankAccount>;
  };

  type NewActivationCode = {
    code : Text;
    isUsed : Bool;
    createdAt : Time.Time;
  };

  type NewUser = {
    id : Text;
    email : Text;
    password : Text;
    commissionBalance : Nat;
    withdrawals : List.List<{
      userId : Text;
      amount : Nat;
      method : {
        #usdt : Text;
        #upi : Text;
        #bankAccount : Text;
      };
      status : {
        #pending;
        #approved;
        #rejected;
      };
      timestamp : Time.Time;
    }>;
    registrationTime : Time.Time;
    isActive : Bool;
  };

  type NewBankAccount = {
    id : Nat;
    userId : Text;
    bankName : Text;
    accountNumber : Text;
    ifscCode : Text;
    internetBankingId : Text;
    fundType : {
      #gaming;
      #stock;
      #political;
      #mixed;
    };
    isVerified : Bool;
  };

  type NewActor = {
    activationCodes : Map.Map<Text, NewActivationCode>;
    users : Map.Map<Text, NewUser>;
    bankAccounts : Map.Map<Nat, NewBankAccount>;
  };

  public func run(old : OldActor) : NewActor {
    let newActivationCodes = old.activationCodes.map<Text, OldActivationCode, NewActivationCode>(
      func(_code, oldCode) {
        {
          code = oldCode.code;
          isUsed = oldCode.isUsed;
          createdAt = oldCode.createdAt;
        };
      }
    );

    let newUsers = old.users.map<Text, OldUser, NewUser>(
      func(_id, oldUser) {
        {
          id = oldUser.id;
          email = oldUser.email;
          password = oldUser.password;
          commissionBalance = oldUser.commissionBalance;
          withdrawals = oldUser.withdrawals;
          registrationTime = oldUser.registrationTime;
          isActive = oldUser.isActive;
        };
      }
    );

    let newBankAccounts = old.bankAccounts.map<Nat, OldBankAccount, NewBankAccount>(
      func(_id, oldAccount) {
        {
          id = oldAccount.id;
          userId = oldAccount.userId;
          bankName = oldAccount.bankName;
          accountNumber = oldAccount.accountNumber;
          ifscCode = oldAccount.ifscCode;
          internetBankingId = oldAccount.internetBankingId;
          fundType = oldAccount.fundType;
          isVerified = oldAccount.isVerified;
        };
      }
    );

    {
      activationCodes = newActivationCodes;
      users = newUsers;
      bankAccounts = newBankAccounts;
    };
  };
};
