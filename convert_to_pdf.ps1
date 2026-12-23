$docxPath = "D:\Lost And Found\Project_Report.docx"
$pdfPath = "D:\Lost And Found\Project_Report.pdf"

Write-Host "Starting Word Application COM object..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = [Microsoft.Office.Interop.Word.WdAlertLevel]::wdAlertsNone

try {
    Write-Host "Opening document: $docxPath"
    $doc = $word.Documents.Open($docxPath, $false, $false)
    
    Write-Host "Updating all fields and Table of Contents..."
    # Update fields in main story
    $doc.Fields.Update()
    
    # Update all Tables of Contents
    foreach ($toc in $doc.TablesOfContents) {
        $toc.Update()
    }
    
    # Save the updated docx
    Write-Host "Saving updated DOCX..."
    $doc.Save()
    
    # Export as PDF (17 = wdFormatPDF)
    Write-Host "Exporting to PDF: $pdfPath"
    $doc.SaveAs([ref]$pdfPath, [ref]17)
    
    Write-Host "Conversion completed successfully!"
} catch {
    Write-Error "Error during Word export: $_"
} finally {
    if ($doc) {
        $doc.Close([ref]$false)
    }
    $word.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
}
