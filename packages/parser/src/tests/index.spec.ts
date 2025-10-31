import ERMLParser from "../engine"

describe("tests for ERMLParser", () => {
  it("should throw argument is of wrong type error", () => {
    expect(() => ERMLParser(1 as any)).toThrow(
      "Argument passed to parser must be of type string"
    )
  })

  it("should parse code correctly", () => {
    const code = `ENTITY Employee {
      PRIMARY "SSN",
      SIMPLE "salary",
      SIMPLE "DoB",
      DERIVED "age",
      COMPOSITE "full_name" {
        SIMPLE "first_name",
        SIMPLE "last_name"
      }
    }
    
    ENTITY Department {
      PRIMARY "name",
      PRIMARY "number",
      DERIVED "employees_number",
      MULTIVALUED "locations"
    }
    
    ENTITY Project {
      PRIMARY "number",
      PRIMARY "name",
      SIMPLE "location"
    }
    
    WEAK ENTITY Dependent OWNER Employee {
      COMPOSITE "key" {
        SIMPLE "name",
        SIMPLE "DoB"
      },
      SIMPLE "relationship",
      SIMPLE "gender"
    }
    
    REL Works_for {
      Employee (1, 1),
      Department (20, N)
    }
    
    REL Manages {
      Employee <PARTIAL, 1>,
      Department <TOTAL, 1>,
      ATTRIBUTES {
        SIMPLE "start_date"
      }
    }
    
    REL Supervision {
      Employee <PARTIAL, 1>,
      Employee <PARTIAL, N>
    }
    
    IDEN REL Dependents_of {
      Employee <PARTIAL, 1>,
      Dependent <TOTAL, N>
    }
    
    REL Works_on {
      Employee <PARTIAL, N>,
      Project <TOTAL, N>,
      ATTRIBUTES {
        SIMPLE "hours"
      }
    }
    
    REL Controls {
      Department <PARTIAL, N>,
      Project <TOTAL, 1>
    }`
    expect(ERMLParser(code)).toMatchSnapshot()
  })
})

describe("ERML Validation Tests", () => {
  
  it("should allow UNIQUE attribute type", () => {
    const code = `ENTITY User {
      PRIMARY "id",
      UNIQUE "email",
      SIMPLE "name"
    }`
    
    expect(() => ERMLParser(code)).not.toThrow()
  })

  it("should throw error for duplicate attribute names in same entity", () => {
    const code = `ENTITY User {
      PRIMARY "id",
      SIMPLE "email",
      UNIQUE "email"
    }`
    
    expect(() => ERMLParser(code)).toThrow(
      /Duplicate attribute name "email"/
    )
  })

  it("should allow same attribute name in different entities", () => {
    const code = `ENTITY User {
      PRIMARY "id",
      UNIQUE "email"
    }
    
    ENTITY Admin {
      PRIMARY "id",
      UNIQUE "email"
    }`
    
    expect(() => ERMLParser(code)).not.toThrow()
  })

  it("should allow composite primary key with two attributes", () => {
    const code = `ENTITY Department {
      PRIMARY "name",
      PRIMARY "number",
      SIMPLE "location"
    }`
    
    expect(() => ERMLParser(code)).not.toThrow()
  })

  it("should throw error for more than two PRIMARY attributes", () => {
    const code = `ENTITY Department {
      PRIMARY "name",
      PRIMARY "number",
      PRIMARY "code",
      SIMPLE "location"
    }`
    
    expect(() => ERMLParser(code)).toThrow(
      /Too many PRIMARY attributes|Maximum 2 PRIMARY/
    )
  })

  it("should reset validation for each entity", () => {
    const code = `ENTITY User {
      PRIMARY "id",
      PRIMARY "email"
    }
    
    ENTITY Book {
      PRIMARY "isbn",
      PRIMARY "edition"
    }`
    
    expect(() => ERMLParser(code)).not.toThrow()
  })

  it("should prevent duplicate attributes in relationships", () => {
    const code = `REL Borrow {
      User <PARTIAL, 1>,
      Book <TOTAL, N>,
      ATTRIBUTES {
        SIMPLE "date",
        SIMPLE "date"
      }
    }`
    
    expect(() => ERMLParser(code)).toThrow(
      /Duplicate attribute name "date"/
    )
  })

  it("should allow same attribute name in entity and its relationship", () => {
    const code = `ENTITY User {
      PRIMARY "id",
      SIMPLE "date"
    }
    WEAK ENTITY Book OWNER User {
      PARTIAL "Name"
    }
    REL Borrow {
      User <PARTIAL, 1>,
      Book <TOTAL, N>,
      ATTRIBUTES {
        SIMPLE "date"
      }
    }`
    
    expect(() => ERMLParser(code)).not.toThrow()
  })
})