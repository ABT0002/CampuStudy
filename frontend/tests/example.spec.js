// @ts-check
import { test, expect } from '@playwright/test';

//sample test for frontend display:
test('projectName is displayed', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  // Expect a title "to contain" a substring.
  await expect(page.locator('span').filter({ hasText: 'CampuStudy' })).toBeVisible();
});

//this test verifies that all possible entries for the search are visible in the search section
//labels to check: course, day, period, location, maxSize, expertise, preference
test('Verify Search Entry Fields Visible', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  await expect(page.locator('xpath=//input[@id="course"]')).toBeVisible();

  //check that labels are present
  await expect(page.locator('xpath=//label[@for="course"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="day"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="period"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="location"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="maxSize"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="expertise"]')).toBeVisible();
  await expect(page.locator('xpath=//label[@for="preference"]')).toBeVisible();

  //check both buttons are visible
  await expect(page.locator('xpath=//button[text()="Search Groups"]')).toBeVisible();
  await expect(page.locator('xpath=//button[text()="Clear Filters"]')).toBeVisible();
});

//test to make sure that all meeting day options are available in the day dropdown
test('Verify Meeting Day Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const dayOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="day"]').click();
  for (const day of dayOptions) {
    await expect(page.locator('xpath=//select[@id="day"]/option[@value="' + day + '"]')).toBeAttached();
  }
});

//test to make sure that all meeting time options are available in the period dropdown
test('Verify Meeting Time Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const timeOptions = ['Morning', 'Afternoon', 'Evening'];

  //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="period"]').click();
  for (const period of timeOptions) {
    await expect(page.locator(`xpath=//select[@id="period"]/option[contains(normalize-space(.), "${period}")]`)).toBeAttached();
  }
});

//test to make sure that all meeting location options are available in the location dropdown
test('Verify Meeting Location Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const locationOptions = ['Any location'];

  //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="location"]').click();
  for (const location of locationOptions) {
    await expect(page.locator(`xpath=//select[@id="location"]/option[contains(normalize-space(.), "${location}")]`)).toBeAttached();
  }
});

//test to make sure that all meeting size options are available in the maxSize dropdown
test('Verify Meeting Size Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const sizeOptions = ['Any size', 'Up to 4 students', 'Up to 5 students', 'Up to 6 students', 'Up to 8 students'];

  //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="maxSize"]').click();
  for (const size of sizeOptions) {
    await expect(page.locator(`xpath=//select[@id="maxSize"]/option[contains(normalize-space(.), "${size}")]`)).toBeAttached();
  }
});

//test to make sure that all meeting expertise options are available in the expertise dropdown
test('Verify Meeting Expertise Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const expertiseOptions = ['Any level', 'Beginner', 'Intermediate', 'Advanced'];

   //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="expertise"]').click();
  for (const expertise of expertiseOptions) {
    await expect(page.locator(`xpath=//select[@id="expertise"]/option[contains(normalize-space(.), "${expertise}")]`)).toBeAttached();
  }
});

//test to make sure that all meeting preference options are available in the preference dropdown
test('Verify Meeting Preference Options', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const preferenceOptions = ['Any preference', 'Independent', 'Collaborative'];

  //click the select option and go through each option to verify it is in that select dropdown
  await page.locator('xpath=//select[@id="preference"]').click();
  for (const preference of preferenceOptions) {
    await expect(page.locator(`xpath=//select[@id="preference"]/option[contains(normalize-space(.), "${preference}")]`)).toBeAttached();
  }
});

test('Create initial Study Group', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  const firstGroupCard = page.locator('article.group-card').nth(0);
  const course = 'CS 1566';
  const firstGroupDate = "Monday";
  const firstGroupTime = "5:00 PM";
  const firstGroupLocation = "Hillman Library";
  const firstGroupLevel = "Intermediate";
  const firstGroupStyle = "Collaborative";


  await page.locator('xpath=//button[contains(text(), "Create Study Group")]').click();
  await page.locator('xpath=//input[@id="course"]').fill(course);
  await page.locator('xpath=//select[@id="day"]').selectOption(firstGroupDate);
  await page.locator('xpath=//input[@id="create-time"]').fill(firstGroupTime);
  await page.locator('xpath=//input[@id="create-location"]').fill(firstGroupLocation);
  await page.locator('xpath=//input[@id="create-max-size"]').fill("6");
  await page.locator('xpath=//select[@id="create-expertise"]').selectOption(firstGroupLevel);
  await page.locator('xpath=//select[@id="create-preference"]').selectOption(firstGroupStyle);
  await page.locator('xpath=//button[text()="Create Group"]').click();
});

//test to make sure that clicking the search button displays the correct search results content (checks first result card)
test('Verify Search Card Results Content', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  const course = 'CS 1530';

  // Enter CS1530 in the search input
  await page.locator('xpath=//input[@id="course"]').fill(course);
  await page.locator('xpath=//button[text()="Search Groups"]').press('Enter');
  
  const firstGroupCard = page.locator('article.group-card').nth(0);
  const firstGroupDate = "Thursday";
  const firstGroupTime = "5:00 PM";
  const firstGroupLocation = "Hillman Library";
  const numberOfMembers = "6 students";
  const firstGroupLevel = "Intermediate";
  const firstGroupStyle = "Collaborative";

  //verify result group card content
  await expect(firstGroupCard).toBeVisible();
  await expect(firstGroupCard.locator('span').filter({ hasText: course })).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupDate + ', ' + firstGroupTime})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupLocation})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: numberOfMembers})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupLevel})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupStyle})).toBeVisible();
  await expect(firstGroupCard.locator('button').filter({ hasText: 'View details' })).toBeVisible();
  await page.locator('xpath=//button[text()="Clear Filters"]').press('Enter');
});

//check that layout of result card is consistent when navigating to the View Details page
test('Verify View Results Content Matches', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  const course = 'CS 1530';
  const firstGroupCard = page.locator('article.group-card').nth(0);
  const firstGroupDate = "Thursday";
  const firstGroupTime = "5:00 PM";
  const firstGroupTimeSelection = "Evening";
  const firstGroupLocation = "Hillman Library";
  const maxSize = "6";
  const firstGroupLevel = "Intermediate";
  const firstGroupStyle = "Collaborative";

  // Enter CS1530 in the search input
  await page.locator('xpath=//input[@id="course"]').fill(course);
  await page.locator('xpath=//button[text()="Search Groups"]').press('Enter');
  
  //select first result and view its details
  await firstGroupCard.locator('button').filter({ hasText: 'View details' }).click();

  //verify this page's details match
  await expect(firstGroupCard.locator('span').filter({ hasText: course })).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupDate + ', ' + firstGroupTime})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupLocation})).toBeVisible();
  await expect(firstGroupCard.locator(`xpath=//*[text()='Maximum size:']/ancestor::p[text()='${maxSize}' and ' students']`)).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupLevel})).toBeVisible();
  await expect(firstGroupCard.locator('p').filter({hasText: firstGroupStyle})).toBeVisible();
  await expect(firstGroupCard.locator('button').filter({ hasText: 'Request an invitation' })).toBeVisible();
  await expect(firstGroupCard.locator('button').filter({ hasText: 'Back to search results' })).toBeVisible();
});

//test to verify that the Back to Search Results button navigates back to the search results page
test('Verify Back to Search Results Button', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  //click first group's view details button
  const firstGroupCard = page.locator('article.group-card').nth(0);
  await firstGroupCard.locator('button').filter({ hasText: 'View details' }).click();
  
  //immediately click the Back to search results button
  await firstGroupCard.locator('button').filter({ hasText: 'Back to search results' }).click();

  //check that heading on main search entry page is visible
  await expect(page.locator('xpath=//h2[@id="search-heading"]')).toBeVisible();
});

//!!NOTE: delete or alter this test once the request invitation feature is implemented
//test to verify that requesting an invitation triggers an alert (since this feature has not finished development and production stage--> is not implemented)
test('Verify Request an Invitation Button- Alert', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  
  //to get to the request invitation button, first click the view details button of the first group
  const firstGroupCard = page.locator('article.group-card').nth(0);
  await firstGroupCard.locator('button').filter({ hasText: 'View details' }).click();

  //click the request and invitation and make sure that it triggers the alert with the correct message
  await firstGroupCard.locator('button').filter({ hasText: 'Request an invitation' }).click();
  page.on('dialog', async dialog => {
    expect(dialog.message()).toBe('Requesting an invitation is coming soon.');
    await dialog.accept();
  });

  //navigate back to main page
  await expect(firstGroupCard.locator('button').filter({ hasText: 'Back to search results' })).toBeVisible();
});

test('Invalid Group Search', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const invalidEntry = 'InvalidGroupName';
  const helperMessage= 'Try changing your search filters or clearing them to see more available study groups.';

  //enter an invalid group name in the search input
  await page.locator('xpath=//input[@id="course"]').fill(invalidEntry);
  await page.click('button[type="submit"]');

  //check that no group cards are visible
  await expect(page.locator('article.group-card')).toHaveCount(0);
  
  //check that the results count message is visible
  await expect(page.locator('xpath=//span[@class="results-count" and normalize-space(.)="0 groups found"]')).toBeVisible();
  
  //check that header says no results found
  await expect(page.locator('xpath=//div[@class="empty-results"]//h3[normalize-space(.)="No matching groups found"]')).toBeVisible();
  
  //check theres a helper message
  await expect(page.locator('xpath=//div[@class="empty-results"]/p[normalize-space(.)="' + helperMessage + '"]')).toBeVisible();

  //check theres a clear filter button that appears
  await expect(page.locator('xpath=//div[@class="empty-results"]//button[normalize-space(.)="Clear Filters"]')).toBeVisible();

});

test('Invalid Group Search- Course Number Format Issue', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const invalidEntry = 'CS1501';
  const helperMessage= 'Try changing your search filters or clearing them to see more available study groups.';

  //enter an invalid group name in the search input
  await page.locator('xpath=//input[@id="course"]').fill(invalidEntry);
  await page.click('button[type="submit"]');

  //check that no group cards are visible
  await expect(page.locator('article.group-card')).toHaveCount(0);
  
  //check that the results count message is visible
  await expect(page.locator('xpath=//span[@class="results-count" and normalize-space(.)="0 groups found"]')).toBeVisible();
  
  //check that header says no results found
  await expect(page.locator('xpath=//div[@class="empty-results"]//h3[normalize-space(.)="No matching groups found"]')).toBeVisible();
  
  //check theres a helper message
  await expect(page.locator('xpath=//div[@class="empty-results"]/p[normalize-space(.)="' + helperMessage + '"]')).toBeVisible();

  //check theres a clear filter button that appears
  await expect(page.locator('xpath=//div[@class="empty-results"]//button[normalize-space(.)="Clear Filters"]')).toBeVisible();

});

//test for seeing all available groups, given a certain course
test('View All Available Groups for a Course- 1+', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const courseName = 'CS 1501';

  //enter the course name in the search input
  await page.locator('xpath=//input[@id="course"]').fill(courseName);
  await page.click('button[type="submit"]');

  //check that at least one group card is visible
  await expect(page.locator('article.group-card')).toHaveCount(2);
  for(let i = 0; i < 2; i++) {
    await expect(page.locator('article.group-card').nth(i).locator('span.course-tag')).toContainText(courseName);
  }
});

//test for searching groups by subject
test('View Search by Subject', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const subject = 'Algorithms Exam Review';

  //enter the course name in the search input
  await page.locator('xpath=//input[@id="course"]').fill(subject);
  await page.click('button[type="submit"]');

  //check that at least one group card is visible
  await expect(page.locator('article.group-card')).toHaveCount(1);
  await expect(page.locator('article.group-card').nth(0).locator('h3')).toContainText(subject);
});