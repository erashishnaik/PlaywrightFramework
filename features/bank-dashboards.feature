Feature: SecureBank user dashboards

  Scenario: Standard user and admin see their own dashboards
    Given I log in as the standard user and the admin in separate sessions
    When both users open their dashboards
    Then the standard user sees the Alex dashboard
    And the admin sees the Admin dashboard
