Feature: Books data table

  Scenario: Read the visible book authors
    Given I open the books data table
    When I read the authors on the current page
    Then I see these book authors:
      | Andrew Hunt      |
      | Robert C. Martin |
      | Erich Gamma      |
      | J.R.R. Tolkien   |
      | Frank Herbert    |
