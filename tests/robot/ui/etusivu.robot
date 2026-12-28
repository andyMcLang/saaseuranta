*** Settings ***
Documentation    Etusivun käyttöliittymätestit: sivun otsikko ja kaupunkilista.

Library          Browser

Suite Setup      New Browser    chromium    headless=True
Test Setup       New Page    ${OSOITE}

Test Tags        ui


*** Variables ***
${OSOITE}    http://localhost:3000


*** Test Cases ***
Etusivu Näyttää Otsikon Säähavainnot
    [Documentation]    Smoke-testi: sivu aukeaa ja latautuu.
    ...    Jos testi kaatuu, palvelin ei ole käynnissä tai index.html ei latautunut.
    [Tags]    smoke
    Get Title    ==    Säähavainnot
    Get Text    h1    ==    Säähavainnot

Etusivu Näyttää Viisi Kaupunkia
    [Documentation]    Jokainen kaupunki saa oman rivinsä listaan. Jos testi kaatuu,
    ...    jokin kaupunki puuttuu tai sovellus.js ei saanut dataa rajapinnasta.
    Get Element Count    css=#kaupungit li    ==    5
